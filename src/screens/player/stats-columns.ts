import { hdrFormat } from '@/shared/jellyfin/hdr-format.ts'
import type { FileFacts, PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import { formatTime } from '@/shared/jellyfin/time.ts'
import type { MediaStream, TranscodingInfo } from '@/shared/jellyfin/types.ts'
import { videoLevel } from '@/shared/jellyfin/video-level.ts'
import type { Formats } from '@/shared/language/formats.ts'
import type { Strings } from '@/shared/language/strings.ts'
import type { Size } from '@/shared/size.ts'

interface Decoded {
  readonly size: Size
  readonly codec: string | null
  readonly frameRate: number | null
}

interface Environment {
  readonly tv: string | undefined
  readonly tizen: string | undefined
  readonly canvas: Size
  readonly server: string | null
  readonly app: string
}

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
  readonly decoded: Decoded | null
  readonly environment: Environment
}

interface StatsRow {
  readonly label: string
  readonly value: string
}

interface StatsSection {
  readonly title: string
  readonly rows: readonly StatsRow[]
}

type Fact = readonly [label: string, value: string | null | undefined]

function statsColumns(
  facts: StatsFacts,
  strings: Strings,
  formats: Formats
): readonly (readonly StatsSection[])[] {
  const { plan } = facts
  const sent = plan?.method === 'Transcode' ? facts.sent : null
  return [
    [
      section(strings.playback, playbackFacts(facts, strings, formats)),
      section(strings.file, plan ? fileFacts(plan.file, strings, formats) : [])
    ],
    [
      section(strings.sentToTv, sent ? sentFacts(sent, strings, formats) : []),
      section(strings.environment, environmentFacts(facts.environment, strings))
    ],
    [
      section(
        strings.video,
        plan?.video ? videoFacts(plan.video, strings, formats) : []
      )
    ],
    [
      section(strings.audio, plan ? audioFacts(plan, strings, formats) : []),
      section(
        strings.subtitles,
        plan?.subtitle ? subtitleFacts(plan.subtitle, strings) : []
      )
    ]
  ]
    .map((column) => column.filter(({ rows }) => rows.length > 0))
    .filter((column) => column.length > 0)
}

function section(title: string, facts: readonly Fact[]): StatsSection {
  return {
    title,
    rows: facts.flatMap(([label, value]) => (value ? [{ label, value }] : []))
  }
}

function playbackFacts(
  { plan, seconds, duration, bufferedTo, decoded }: StatsFacts,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  const isBufferedAhead = bufferedTo !== null && bufferedTo > seconds
  return [
    [strings.method, plan && methodText(plan.method, strings)],
    [strings.reasons, plan && reasonsText(plan.conversionReasons, strings)],
    [strings.protocol, plan && PROTOCOLS[plan.method]],
    [strings.position, positionText(seconds, duration)],
    [
      strings.buffer,
      isBufferedAhead ? strings.ahead(formatTime(bufferedTo - seconds)) : null
    ],
    [strings.decoded, decoded && decodedText(decoded, formats)]
  ]
}

const PROTOCOLS: Readonly<Record<PlaybackPlan['method'], string>> = {
  DirectPlay: 'HTTP',
  Transcode: 'HLS'
}

function environmentFacts(
  { tv, tizen, canvas, server, app }: Environment,
  strings: Strings
): readonly Fact[] {
  return [
    [strings.tv, tv],
    [strings.system, tizen && `Tizen ${tizen}`],
    [strings.interfaceSize, sizeText(canvas.width, canvas.height)],
    [strings.server, server && `Jellyfin ${server}`],
    [strings.app, `MiEOW TV ${app}`]
  ]
}

function fileFacts(
  { container, bytes, bitrate }: FileFacts,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  return [
    [strings.container, container?.toUpperCase()],
    [strings.size, known(bytes, formats.fileSize)],
    [strings.bitrate, known(bitrate, formats.bitrate)]
  ]
}

function videoFacts(
  video: MediaStream,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  return [
    [strings.codec, codecText(video)],
    [strings.level, videoLevel(video.Codec, video.Level)],
    [strings.resolution, sizeText(video.Width, video.Height)],
    [strings.aspectRatio, video.AspectRatio],
    [strings.frameRate, frameRateText(video.ReferenceFrameRate, formats)],
    [strings.dynamicRange, hdrFormat(video.VideoRangeType)],
    [strings.bitDepth, known(video.BitDepth, strings.bits)],
    [strings.pixelFormat, video.PixelFormat],
    [strings.colour, colourText(video)],
    [strings.referenceFrames, known(video.RefFrames, String)],
    [strings.bitrate, known(video.BitRate, formats.bitrate)]
  ]
}

function audioFacts(
  { audio, audioIndex }: Pick<PlaybackPlan, 'audio' | 'audioIndex'>,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  const at = audio.findIndex(({ Index }) => Index === audioIndex)
  const track = audio[at]
  if (!track) return []
  return [
    [strings.chosenTrack, strings.trackOf(at + 1, audio.length)],
    [strings.codec, codecText(track)],
    [strings.channels, track.ChannelLayout || known(track.Channels, String)],
    [
      strings.sampleRate,
      known(track.SampleRate, (rate) => `${formats.number(rate / 1000)} kHz`)
    ],
    [strings.bitDepth, known(track.BitDepth, strings.bits)],
    [strings.bitrate, known(track.BitRate, formats.bitrate)],
    [strings.trackLanguage, track.Language]
  ]
}

function subtitleFacts(
  subtitle: MediaStream,
  strings: Strings
): readonly Fact[] {
  return [
    [strings.codec, codecText(subtitle)],
    [strings.trackLanguage, subtitle.Language],
    [
      strings.drawnBy,
      subtitle.IsTextSubtitleStream ? strings.theApp : strings.theServer
    ]
  ]
}

function sentFacts(
  sent: TranscodingInfo,
  strings: Strings,
  formats: Formats
): readonly Fact[] {
  const oneDecimal = (value: number) =>
    formats.number(Math.round(value * 10) / 10)
  const hardware = sent.HardwareAccelerationType
  return [
    [strings.container, sent.Container?.toUpperCase()],
    [strings.resolution, sizeText(sent.Width, sent.Height)],
    [
      strings.videoCodec,
      sentCodecText(sent.VideoCodec, sent.IsVideoDirect, strings)
    ],
    [
      strings.audioCodec,
      sentCodecText(sent.AudioCodec, sent.IsAudioDirect, strings)
    ],
    [strings.channels, known(sent.AudioChannels, String)],
    [strings.bitrate, known(sent.Bitrate, formats.bitrate)],
    [
      strings.progress,
      known(sent.CompletionPercentage, (percent) => `${oneDecimal(percent)}%`)
    ],
    [strings.speed, known(sent.Framerate, (rate) => `${oneDecimal(rate)} fps`)],
    [strings.graphicsChip, hardware === 'none' ? null : hardware?.toUpperCase()]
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

function decodedText(
  { codec, size, frameRate }: Decoded,
  formats: Formats
): string {
  return joined([
    codec?.toUpperCase(),
    sizeText(size.width, size.height),
    frameRateText(frameRate, formats)
  ])
}

function colourText({
  ColorPrimaries,
  ColorTransfer,
  ColorSpace
}: MediaStream): string {
  return joined([...new Set([ColorPrimaries, ColorTransfer, ColorSpace])])
}

function sentCodecText(
  codec: string | undefined,
  isUnchanged: boolean | undefined,
  strings: Strings
): string | null {
  if (!codec) return null
  const name = codec.toUpperCase()
  return isUnchanged ? strings.unchanged(name) : name
}

function frameRateText(
  rate: number | null | undefined,
  formats: Formats
): string | null {
  return known(rate, (value) => `${formats.number(value)} fps`)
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

function sizeText(
  width: number | undefined,
  height: number | undefined
): string | null {
  return width && height ? `${Math.round(width)} × ${Math.round(height)}` : null
}

function joined(parts: readonly (string | null | undefined)[]): string {
  return parts.filter(Boolean).join(' · ')
}

export { statsColumns, type StatsFacts, type StatsSection }
