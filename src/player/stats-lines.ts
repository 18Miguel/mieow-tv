import { hdrFormat } from '@/jellyfin/hdr-format.ts'
import type { FileFacts, PlaybackPlan } from '@/jellyfin/playback.ts'
import { formatTime } from '@/jellyfin/time.ts'
import type { MediaStream, TranscodingInfo } from '@/jellyfin/types.ts'
import type { Formats } from '@/language/formats.ts'
import type { Strings } from '@/language/strings.ts'

interface StatsFacts {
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

interface StatsLine {
  readonly label: string
  readonly value: string
}

type Part = string | null | undefined

function statsLines(
  facts: StatsFacts,
  strings: Strings,
  formats: Formats
): readonly StatsLine[] {
  const { plan } = facts
  const audio = plan?.audio.find(({ Index }) => Index === plan.audioIndex)
  const sent = plan?.method === 'Transcode' ? facts.sent : null
  return [
    line(strings.playback, [plan && methodText(plan.method, strings)]),
    line(strings.reasons, reasonTexts(plan?.conversionReasons ?? [], strings)),
    line(strings.position, positionParts(facts, strings)),
    line(strings.file, plan ? fileParts(plan.file, formats) : []),
    line(
      strings.video,
      plan?.video ? videoParts(plan.video, strings, formats) : []
    ),
    line(strings.audio, audio ? audioParts(audio, strings, formats) : []),
    line(strings.subtitles, plan?.subtitle ? subtitleParts(plan.subtitle) : []),
    line(strings.sentToTv, sent ? sentParts(sent, strings, formats) : []),
    line(
      strings.converting,
      sent ? convertingParts(sent, strings, formats) : []
    )
  ].filter(({ value }) => value !== '')
}

function line(label: string, parts: readonly Part[]): StatsLine {
  return { label, value: parts.filter(Boolean).join(' · ') }
}

function fileParts(file: FileFacts, formats: Formats): readonly Part[] {
  return [
    file.container?.toUpperCase(),
    known(file.bytes, formats.fileSize),
    known(file.bitrate, formats.bitrate)
  ]
}

function videoParts(
  video: MediaStream,
  strings: Strings,
  formats: Formats
): readonly Part[] {
  return [
    codecText(video),
    resolutionText(video.Width, video.Height),
    known(video.ReferenceFrameRate, (rate) => `${formats.number(rate)} fps`),
    known(video.BitDepth, strings.bits),
    hdrFormat(video.VideoRangeType),
    known(video.BitRate, formats.bitrate)
  ]
}

function audioParts(
  audio: MediaStream,
  strings: Strings,
  formats: Formats
): readonly Part[] {
  return [
    codecText(audio),
    audio.ChannelLayout || known(audio.Channels, strings.channels),
    known(audio.SampleRate, (rate) => `${formats.number(rate / 1000)} kHz`),
    known(audio.BitDepth, strings.bits),
    known(audio.BitRate, formats.bitrate),
    audio.Language
  ]
}

function subtitleParts(subtitle: MediaStream): readonly Part[] {
  return [codecText(subtitle), subtitle.Language]
}

function positionParts(
  { seconds, duration, bufferedTo }: StatsFacts,
  strings: Strings
): readonly Part[] {
  const isBufferedAhead = bufferedTo !== null && bufferedTo > seconds
  return [
    positionText(seconds, duration),
    isBufferedAhead ? strings.bufferedTo(formatTime(bufferedTo)) : null
  ]
}

function sentParts(
  sent: TranscodingInfo,
  strings: Strings,
  formats: Formats
): readonly Part[] {
  return [
    resolutionText(sent.Width, sent.Height),
    sent.VideoCodec?.toUpperCase(),
    sent.AudioCodec?.toUpperCase(),
    known(sent.AudioChannels, strings.channels),
    known(sent.Bitrate, formats.bitrate)
  ]
}

function convertingParts(
  {
    CompletionPercentage,
    Framerate,
    HardwareAccelerationType: hardware
  }: TranscodingInfo,
  strings: Strings,
  formats: Formats
): readonly Part[] {
  const rounded = (value: number) => formats.number(Math.round(value * 10) / 10)
  return [
    known(CompletionPercentage, (percent) =>
      strings.converted(rounded(percent))
    ),
    known(Framerate, (rate) => `${rounded(rate)} fps`),
    hardware === 'none' ? null : hardware?.toUpperCase()
  ]
}

function methodText(method: PlaybackPlan['method'], strings: Strings): string {
  return method === 'DirectPlay'
    ? strings.playedAsItIs
    : strings.convertedByServer
}

function reasonTexts(
  reasons: readonly string[],
  strings: Strings
): readonly string[] {
  const texts: Readonly<Partial<Record<string, string>>> =
    strings.conversionReasons
  return reasons.map((reason) => texts[reason] ?? reason)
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

function codecText({ Codec, Profile }: MediaStream): string {
  return [Codec?.toUpperCase(), Profile].filter(Boolean).join(' ')
}

function resolutionText(
  width: number | undefined,
  height: number | undefined
): string | null {
  return width && height ? `${width} × ${height}` : null
}

export { statsLines, type StatsFacts, type StatsLine }
