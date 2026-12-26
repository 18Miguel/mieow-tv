import type { Size } from '@/size.ts'

interface Quality extends Size {
  readonly bitrate: number
}

const QUALITIES: readonly Quality[] = [
  { width: 3840, height: 2160, bitrate: 80_000_000 },
  { width: 1920, height: 1080, bitrate: 20_000_000 },
  { width: 1280, height: 720, bitrate: 8_000_000 },
  { width: 854, height: 480, bitrate: 3_000_000 }
]

export { QUALITIES, type Quality }
