import { hdrFormat } from '@/jellyfin/hdr-format.ts'
import type { FileFacts, PlaybackPlan } from '@/jellyfin/playback.ts'
import { formatTime } from '@/jellyfin/time.ts'
import type { MediaStream, TranscodingInfo } from '@/jellyfin/types.ts'
import type { Formats } from '@/language/formats.ts'
import type { Strings } from '@/language/strings.ts'

export interface InfoFacts {
  readonly plan: Pick<
    PlaybackPlan,
    | 'method'
    | 'file'
    | 'video'
    | 'audio'
    | 'audioIndex'
    | 'subtitle'
    | 'conversionReasons'
  > | null
  readonly sent: TranscodingInfo | null
  readonly seconds: number
  readonly duration: number | null
  readonly bufferedTo: number | null
}

interface InfoRow {
  readonly label: string
  readonly value: string
}

export interface InfoSection {
  readonly title: string
  readonly rows: readonly InfoRow[]
}

type Fact = readonly [label: string, value: string | null | undefined]

export function infoColumns(
  facts: InfoFacts,
  strings: Strings,
  formats: Formats
): readonly (readonly InfoSection[])[] {
  const { plan } = facts
  const audio = plan?.audio.find(({ Index }) => Index === plan.audioIndex)
  const sent = plan?.method === 'Transcode' ? facts.sent : null
  return [
    [
      section(strings.file, fileFacts(plan?.file, strings, formats)),
      section(strings.video, videoFacts(plan?.video, strings, formats))
    ],
    [
      section(strings.audio, audioFacts(audio, strings, formats)),
      section(strings.subtitles, subtitleFacts(plan?.subtitle, strings))
    ],
    [
      section(strings.playback, playbackFacts(facts, strings)),
      section(strings.sentToTv, sentFacts(sent, strings, formats))
    ]
  ].map((column) => column.filter(({ rows }) => rows.length > 0))
}

function section(title: string, facts: readonly Fact[]): InfoSection {
  return {
    title,
    rows: facts.flatMap(([label, value]) => (value ? [{ label, value }] : []))
  }
}

function fileFacts(
  file: FileFacts | undefined,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  return [
    [strings.container, file?.container?.toUpperCase()],
    [strings.size, known(file?.bytes, formats.fileSize)],
    [strings.bitrate, known(file?.bitrate, formats.bitrate)]
  ]
}

function videoFacts(
  video: MediaStream | null | undefined,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  return [
    [strings.codec, codecText(video)],
    [strings.resolution, resolutionText(video?.Width, video?.Height)],
    [
      strings.frameRate,
      known(video?.ReferenceFrameRate, (rate) => `${formats.number(rate)} fps`)
    ],
    [strings.bitDepth, known(video?.BitDepth, strings.bits)],
    [strings.hdr, hdrFormat(video?.VideoRangeType)],
    [strings.bitrate, known(video?.BitRate, formats.bitrate)]
  ]
}

function audioFacts(
  audio: MediaStream | undefined,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  return [
    [strings.codec, codecText(audio)],
    [strings.channels, audio?.ChannelLayout || known(audio?.Channels, String)],
    [
      strings.sampleRate,
      known(audio?.SampleRate, (rate) => `${formats.number(rate / 1000)} kHz`)
    ],
    [strings.bitrate, known(audio?.BitRate, formats.bitrate)],
    [strings.trackLanguage, audio?.Language]
  ]
}

function subtitleFacts(
  subtitle: MediaStream | null | undefined,
  strings: Strings
): readonly Fact[] {
  return [
    [strings.codec, codecText(subtitle)],
    [strings.trackLanguage, subtitle?.Language]
  ]
}

function playbackFacts(
  { plan, seconds, duration, bufferedTo }: InfoFacts,
  strings: Strings
): readonly Fact[] {
  const isBufferedAhead = bufferedTo !== null && bufferedTo > seconds
  return [
    [strings.method, plan && methodText(plan.method, strings)],
    [strings.reasons, plan && reasonsText(plan.conversionReasons, strings)],
    [strings.position, positionText(seconds, duration)],
    [strings.bufferedTo, isBufferedAhead ? formatTime(bufferedTo) : null]
  ]
}

function sentFacts(
  sent: TranscodingInfo | null,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  return [
    [strings.resolution, resolutionText(sent?.Width, sent?.Height)],
    [strings.videoCodec, sent?.VideoCodec?.toUpperCase()],
    [strings.audioCodec, sent?.AudioCodec?.toUpperCase()],
    [strings.bitrate, known(sent?.Bitrate, formats.bitrate)]
  ]
}

function methodText(method: PlaybackPlan['method'], strings: Strings): string {
  return method === 'DirectPlay'
    ? strings.playedAsItIs
    : strings.convertedByServer
}

function reasonsText(reasons: readonly string[], strings: Strings): string {
  const texts: Readonly<Partial<Record<string, string>>> =
    strings.conversionReasons
  return reasons.map((reason) => texts[reason] ?? reason).join('\n')
}

function positionText(seconds: number, duration: number | null): string {
  const position = formatTime(seconds)
  return duration === null ? position : `${position} / ${formatTime(duration)}`
}

function known(
  value: number | null | undefined,
  format: (value: number) => string
): string | null {
  return value ? format(value) : null
}

function codecText(
  stream: Pick<MediaStream, 'Codec' | 'Profile'> | null | undefined
): string {
  return [stream?.Codec?.toUpperCase(), stream?.Profile]
    .filter(Boolean)
    .join(', ')
}

function resolutionText(
  width: number | undefined,
  height: number | undefined
): string | null {
  return width && height ? `${width} × ${height}` : null
}
