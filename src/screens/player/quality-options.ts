import {
  QUALITIES,
  type Quality,
  qualityKey
} from '@/shared/jellyfin/quality.ts'
import {
  resolutionLines,
  resolutionName
} from '@/shared/jellyfin/resolution.ts'
import type { Formats } from '@/shared/language/formats.ts'
import type { Strings } from '@/shared/language/strings.ts'
import type { Size } from '@/shared/size.ts'
import type { Option } from '@/shared/ui/option.ts'

function qualityOptions(
  pictureSize: Size | null,
  fileBitrate: number | undefined,
  { original }: Pick<Strings, 'original'>,
  formats: Pick<Formats, 'bitrate'>
): readonly Option[] {
  const name = pictureSize
    ? `${original} (${resolutionName(pictureSize)})`
    : original
  const lowerQualities = pictureSize ? qualitiesBelow(pictureSize) : []
  return [
    { key: qualityKey(null), label: withBitrate(name, fileBitrate, formats) },
    ...lowerQualities.map((quality) => ({
      key: qualityKey(quality),
      label: withBitrate(resolutionName(quality), quality.bitrate, formats)
    }))
  ]
}

function qualitiesBelow(pictureSize: Size): readonly Quality[] {
  const lines = resolutionLines(pictureSize)
  return QUALITIES.filter((quality) => resolutionLines(quality) < lines)
}

function startingQuality(
  preferred: Quality | null,
  pictureSize: Size | null
): Quality | null {
  if (!preferred || !pictureSize) return null
  return qualitiesBelow(pictureSize).includes(preferred) ? preferred : null
}

function withBitrate(
  name: string,
  bitrate: number | undefined,
  formats: Pick<Formats, 'bitrate'>
): string {
  return bitrate ? `${name} · ${formats.bitrate(bitrate)}` : name
}

export { qualityOptions, startingQuality }
