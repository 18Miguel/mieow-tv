import { canResume, isWatched } from '@/shared/jellyfin/progress.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { Strings } from '@/shared/language/strings.ts'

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

function episodeActions(
  episode: Pick<MediaItem, 'UserData'>
): readonly ('watched' | 'beginning')[] {
  return canResume(episode) ? ['watched', 'beginning'] : ['watched']
}

function actionLabels(
  title: Pick<MediaItem, 'UserData'>,
  strings: Strings
): Readonly<Record<MoreAction, string>> {
  return {
    beginning: strings.playFromBeginning,
    watched: isWatched(title) ? strings.markAsUnwatched : strings.markAsWatched,
    trailer: strings.trailer,
    version: strings.chooseVersion
  }
}

export { actionLabels, episodeActions, moreActions, needsMenu, type MoreAction }
