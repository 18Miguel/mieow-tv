import { secondsFromTicks } from './time.ts'
import type { MediaItem } from './types.ts'

interface Progress {
  readonly fraction: number
  readonly secondsLeft: number
}

function progressOf({
  RunTimeTicks,
  UserData
}: Pick<MediaItem, 'RunTimeTicks' | 'UserData'>): Progress | null {
  const duration = secondsFromTicks(RunTimeTicks)
  const position = secondsFromTicks(UserData?.PlaybackPositionTicks)
  if (duration === null || position === null) return null
  const reached = Math.min(position, duration)
  return { fraction: reached / duration, secondsLeft: duration - reached }
}

function playedFractionOf(
  video: Pick<MediaItem, 'RunTimeTicks' | 'UserData'>
): number | null {
  return progressOf(video)?.fraction ?? null
}

function canResume({ UserData }: Pick<MediaItem, 'UserData'>): boolean {
  return secondsFromTicks(UserData?.PlaybackPositionTicks) !== null
}

function isWatched({ UserData }: Pick<MediaItem, 'UserData'>): boolean {
  return UserData?.Played ?? false
}

function unwatchedEpisodes({
  UserData
}: Pick<MediaItem, 'UserData'>): number | null {
  return UserData?.UnplayedItemCount || null
}

function fromBeginning(video: MediaItem): MediaItem {
  return {
    ...video,
    UserData: { ...video.UserData, PlaybackPositionTicks: 0 }
  }
}

export {
  canResume,
  fromBeginning,
  isWatched,
  playedFractionOf,
  progressOf,
  unwatchedEpisodes,
  type Progress
}
