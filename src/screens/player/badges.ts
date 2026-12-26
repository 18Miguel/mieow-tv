import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import { resolutionName } from '@/shared/jellyfin/resolution.ts'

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

export { badges }
