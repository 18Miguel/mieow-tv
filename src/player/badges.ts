import type { PlaybackPlan } from '@/jellyfin/playback.ts'
import type { Size } from '@/size.ts'

const RESOLUTIONS = [
  { name: '4K', width: 3200, height: 1800 },
  { name: '1440p', width: 2240, height: 1300 },
  { name: '1080p', width: 1800, height: 1000 },
  { name: '720p', width: 1200, height: 700 }
] as const

function resolutionName({ width, height }: Size): string {
  const resolution = RESOLUTIONS.find(
    (least) => width >= least.width || height >= least.height
  )
  return resolution?.name ?? `${height}p`
}

function badges({
  pictureSize,
  audio,
  audioIndex
}: Pick<
  PlaybackPlan,
  'pictureSize' | 'audio' | 'audioIndex'
>): readonly string[] {
  const codec = audio.find(({ Index }) => Index === audioIndex)?.Codec
  return [
    ...(pictureSize ? [resolutionName(pictureSize)] : []),
    ...(codec ? [codec.toUpperCase()] : [])
  ]
}

export { resolutionName, badges }
