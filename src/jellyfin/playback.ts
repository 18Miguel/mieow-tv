import type { Size } from '../size.ts';
import type { JellyfinClient } from './client.ts';
import type { MediaSource, MediaStream } from './types.ts';

export interface PlaybackPlan {
  readonly url: string;
  readonly method: 'DirectPlay' | 'Transcode';
  readonly sourceId: string;
  readonly playSessionId: string | undefined;
  readonly audio: readonly MediaStream[];
  readonly subtitles: readonly MediaStream[];
  readonly audioIndex: number | undefined;
  readonly audioTrackPosition: number | null;
  readonly pictureSize: Size | null;
}

export class CannotPlayError extends Error {
  readonly reason: string | null;

  constructor(reason: string | null) {
    super(`The server cannot play this (${reason ?? 'no media'})`);
    this.name = 'CannotPlayError';
    this.reason = reason;
  }
}

export class CannotConvertError extends Error {
  constructor() {
    super('The server cannot convert this for the TV');
    this.name = 'CannotConvertError';
  }
}

function ofType(source: MediaSource, type: string): MediaStream[] {
  return (source.MediaStreams ?? []).filter((stream) => stream.Type === type);
}

function pictureSize(source: MediaSource): Size | null {
  const video = ofType(source, 'Video')[0];
  return video?.Width && video.Height ? { width: video.Width, height: video.Height } : null;
}

export async function planPlayback(
  client: JellyfinClient,
  itemId: string,
  audioIndex?: number,
  burnIndex?: number,
): Promise<PlaybackPlan> {
  const info = await client.playbackInfo(itemId, audioIndex, burnIndex);
  const source = info.MediaSources?.[0];
  if (!source) throw new CannotPlayError(info.ErrorCode ?? null);

  const audio = ofType(source, 'Audio');
  const chosen = audioIndex ?? source.DefaultAudioStreamIndex ?? audio[0]?.Index;
  const shared = {
    sourceId: source.Id,
    playSessionId: info.PlaySessionId,
    audio,
    subtitles: ofType(source, 'Subtitle'),
    audioIndex: chosen,
    pictureSize: pictureSize(source),
  };

  if (source.SupportsDirectPlay && burnIndex === undefined) {
    const query = new URLSearchParams({
      static: 'true',
      mediaSourceId: source.Id,
      deviceId: client.deviceId,
      ApiKey: client.session?.token ?? '',
    });
    if (info.PlaySessionId) query.set('playSessionId', info.PlaySessionId);
    const track = audio.findIndex((stream) => stream.Index === chosen);
    return {
      ...shared,
      method: 'DirectPlay',
      url: `${client.server}/Videos/${itemId}/stream?${query.toString()}`,
      audioTrackPosition: track < 0 ? null : track,
    };
  }
  if (!source.TranscodingUrl) throw new CannotConvertError();
  return {
    ...shared,
    method: 'Transcode',
    url: client.server + source.TranscodingUrl,
    audioTrackPosition: null,
  };
}
