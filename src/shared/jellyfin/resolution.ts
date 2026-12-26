import type { Size } from '@/shared/size.ts'

const RESOLUTIONS = [
  { name: '8K', lines: 4320, width: 6400, height: 3600 },
  { name: '4K', lines: 2160, width: 3200, height: 1800 },
  { name: '1440p', lines: 1440, width: 2240, height: 1300 },
  { name: '1080p', lines: 1080, width: 1800, height: 1000 },
  { name: '720p', lines: 720, width: 1200, height: 700 }
] as const

function resolutionOf({ width, height }: Size) {
  return RESOLUTIONS.find(
    (least) => width >= least.width || height >= least.height
  )
}

function resolutionName(size: Size): string {
  return resolutionOf(size)?.name ?? `${size.height}p`
}

function resolutionLines(size: Size): number {
  return resolutionOf(size)?.lines ?? size.height
}

export { resolutionLines, resolutionName }
