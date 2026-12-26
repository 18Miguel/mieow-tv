import { canResume } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

type MoreAction = 'beginning' | 'watched' | 'trailer' | 'version'

function moreActions(
  {
    LocalTrailerCount = 0,
    MediaSources = []
  }: Pick<MediaItem, 'LocalTrailerCount' | 'MediaSources'>,
  video: Pick<MediaItem, 'UserData'> | null
): readonly MoreAction[] {
  const offered: Readonly<Record<MoreAction, boolean>> = {
    beginning: video !== null && canResume(video),
    watched: true,
    trailer: LocalTrailerCount > 0,
    version: MediaSources.length > 1
  }
  return (['beginning', 'watched', 'trailer', 'version'] as const).filter(
    (action) => offered[action]
  )
}

function needsMenu(actions: readonly MoreAction[]): boolean {
  return actions.length > 1
}

export { moreActions, needsMenu, type MoreAction }
