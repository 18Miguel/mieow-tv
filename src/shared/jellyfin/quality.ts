import type { Size } from '@/shared/size.ts'

import { resolutionName } from './resolution.ts'

const ORIGINAL = 'original'

interface Quality extends Size {
  readonly bitrate: number
}

const QUALITIES: readonly Quality[] = [
  { width: 3840, height: 2160, bitrate: 80_000_000 },
  { width: 1920, height: 1080, bitrate: 20_000_000 },
  { width: 1280, height: 720, bitrate: 8_000_000 },
  { width: 854, height: 480, bitrate: 3_000_000 }
]

function qualityKey(quality: Quality | null): string {
  return quality ? resolutionName(quality) : ORIGINAL
}

function qualityFor(key: string): Quality | null {
  return QUALITIES.find((quality) => qualityKey(quality) === key) ?? null
}

export { QUALITIES, qualityFor, qualityKey, type Quality }
