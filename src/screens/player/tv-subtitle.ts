import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import type { MediaStream } from '@/shared/jellyfin/types.ts'

type Subtitle = Pick<
  MediaStream,
  'Index' | 'IsTextSubtitleStream' | 'IsExternal'
>

interface Subtitles extends Pick<PlaybackPlan, 'method'> {
  readonly subtitles: readonly Subtitle[]
  readonly subtitle: Subtitle | null
}

function tvSubtitleTrack<Track>(
  { method, subtitles, subtitle }: Subtitles,
  tvTracks: readonly Track[]
): Track | null {
  if (method !== 'DirectPlay' || !subtitle?.IsTextSubtitleStream) return null
  const inFile = subtitles.filter(({ IsExternal }) => !IsExternal)
  const textInFile = inFile.filter(
    ({ IsTextSubtitleStream }) => IsTextSubtitleStream
  )
  const listed = [inFile, textInFile].find(
    ({ length }) => length === tvTracks.length
  )
  const position = listed?.findIndex(({ Index }) => Index === subtitle.Index)
  return position === undefined ? null : (tvTracks[position] ?? null)
}

interface TvPlayer<Track> {
  readonly availableSubtitleTracks: readonly Track[]
  subtitleTrack: Track | null
}

function drawSubtitleOnTv<Track>(
  player: TvPlayer<Track>,
  plan: Subtitles | null
): void {
  player.subtitleTrack =
    plan && tvSubtitleTrack(plan, player.availableSubtitleTracks)
}

export { drawSubtitleOnTv, tvSubtitleTrack }
