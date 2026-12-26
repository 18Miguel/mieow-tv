import { QUALITIES, type Quality } from '@/jellyfin/quality.ts'
import type { Formats } from '@/language/formats.ts'
import type { Strings } from '@/language/strings.ts'
import type { Size } from '@/size.ts'
import type { Option } from '@/ui/option.ts'

import { resolutionLines, resolutionName } from './resolution.ts'

const ORIGINAL = 'original'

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
    { key: ORIGINAL, label: withBitrate(name, fileBitrate, formats) },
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

function qualityKey(quality: Quality | null): string {
  return quality ? resolutionName(quality) : ORIGINAL
}

function qualityFor(key: string): Quality | null {
  return QUALITIES.find((quality) => qualityKey(quality) === key) ?? null
}

export { qualityFor, qualityKey, qualityOptions, startingQuality }
