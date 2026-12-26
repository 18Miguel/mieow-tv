import type { Size } from '@/shared/size.ts'

import type { JellyfinClient, TracksRequest } from './client.ts'
import type { Quality } from './quality.ts'
import { secondsFromTicks } from './time.ts'
import type { MediaSource, MediaStream } from './types.ts'

interface FileFacts {
  readonly container: string | undefined
  readonly bytes: number | undefined
  readonly bitrate: number | undefined
}

interface PlaybackPlan {
  readonly url: string
  readonly method: 'DirectPlay' | 'Transcode'
  readonly sourceId: string
  readonly playSessionId: string | undefined
  readonly audio: readonly MediaStream[]
  readonly subtitles: readonly MediaStream[]
  readonly audioIndex: number | undefined
  readonly subtitle: MediaStream | null
  readonly quality: Quality | null
  readonly audioTrackPosition: number | null
  readonly pictureSize: Size | null
  readonly duration: number | null
  readonly file: FileFacts
  readonly video: MediaStream | null
  readonly conversionReasons: readonly string[]
}

const PICTURE_SUBTITLES_REASON = 'SubtitleCodecNotSupported'

interface StreamChoice {
  readonly sourceId: string
  readonly audioIndex: number | undefined
  readonly subtitle: MediaStream | null
  readonly quality: Quality | null
}

type VersionChoice = Pick<StreamChoice, 'sourceId'>

class CannotPlayError extends Error {
  readonly reason: string | null

  constructor(reason: string | null) {
    super(`The server cannot play this (${reason ?? 'no media'})`)
    this.name = 'CannotPlayError'
    this.reason = reason
  }
}

class CannotConvertError extends Error {
  constructor() {
    super('The server cannot convert this for the TV')
    this.name = 'CannotConvertError'
  }
}

function ofType(source: MediaSource, type: string): MediaStream[] {
  return (source.MediaStreams ?? []).filter((stream) => stream.Type === type)
}

function pictureSize(video: MediaStream | null): Size | null {
  return video?.Width && video.Height
    ? { width: video.Width, height: video.Height }
    : null
}

function isPicture(subtitle: MediaStream | null): subtitle is MediaStream {
  return subtitle !== null && !subtitle.IsTextSubtitleStream
}

function changeReopensStream(
  from: MediaStream | null,
  to: MediaStream | null
): boolean {
  return isPicture(from) || isPicture(to)
}

function defaultSubtitle(source: MediaSource): MediaStream | null {
  return (
    ofType(source, 'Subtitle').find(
      ({ Index }) => Index === source.DefaultSubtitleStreamIndex
    ) ?? null
  )
}

function conversionReasons(
  transcodingUrl: string,
  subtitle: MediaStream | null
): readonly string[] {
  const [, reasons] = /[?&]TranscodeReasons=([^&]+)/.exec(transcodingUrl) ?? []
  const fromServer = reasons?.split(',') ?? []
  return isPicture(subtitle)
    ? [...new Set([...fromServer, PICTURE_SUBTITLES_REASON])]
    : fromServer
}

function choosesTracks(
  choice: StreamChoice | VersionChoice | undefined
): choice is StreamChoice {
  return choice !== undefined && 'subtitle' in choice
}

function tracksRequest({
  audioIndex,
  subtitle,
  quality
}: StreamChoice): TracksRequest {
  return {
    audioIndex,
    burnIndex: isPicture(subtitle) ? subtitle.Index : undefined,
    quality
  }
}

async function planPlayback(
  client: JellyfinClient,
  itemId: string,
  choice?: StreamChoice | VersionChoice
): Promise<PlaybackPlan> {
  const tracks = choosesTracks(choice) ? choice : undefined
  const info = await client.playbackInfo(
    itemId,
    choice?.sourceId,
    tracks && tracksRequest(tracks)
  )
  const source = info.MediaSources?.[0]
  if (!source) throw new CannotPlayError(info.ErrorCode ?? null)

  const audio = ofType(source, 'Audio')
  const audioIndex =
    tracks?.audioIndex ?? source.DefaultAudioStreamIndex ?? audio[0]?.Index
  const subtitle = tracks ? tracks.subtitle : defaultSubtitle(source)
  const video = ofType(source, 'Video')[0] ?? null
  const shared = {
    sourceId: source.Id,
    playSessionId: info.PlaySessionId,
    audio,
    subtitles: ofType(source, 'Subtitle'),
    audioIndex,
    subtitle,
    quality: tracks?.quality ?? null,
    pictureSize: pictureSize(video),
    duration: secondsFromTicks(source.RunTimeTicks),
    file: {
      container: source.Container,
      bytes: source.Size,
      bitrate: source.Bitrate
    },
    video
  }

  if (source.SupportsDirectPlay && !isPicture(subtitle)) {
    const query = new URLSearchParams({
      static: 'true',
      mediaSourceId: source.Id,
      deviceId: client.deviceId,
      ApiKey: client.session?.token ?? ''
    })
    if (info.PlaySessionId) query.set('playSessionId', info.PlaySessionId)
    const track = audio.findIndex((stream) => stream.Index === audioIndex)
    return {
      ...shared,
      method: 'DirectPlay',
      url: `${client.server}/Videos/${itemId}/stream?${query.toString()}`,
      audioTrackPosition: track < 0 ? null : track,
      conversionReasons: []
    }
  }
  if (!source.TranscodingUrl) throw new CannotConvertError()
  return {
    ...shared,
    method: 'Transcode',
    url: client.server + source.TranscodingUrl,
    audioTrackPosition: null,
    conversionReasons: conversionReasons(source.TranscodingUrl, subtitle)
  }
}

export {
  CannotPlayError,
  CannotConvertError,
  changeReopensStream,
  planPlayback,
  type FileFacts,
  type PlaybackPlan,
  type StreamChoice
}
