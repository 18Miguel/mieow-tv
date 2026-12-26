import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { fromBeginning, isWatched } from '@/shared/jellyfin/progress.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

import type { MoreAction } from './more-actions.ts'

interface ActionOptions {
  readonly client: Pick<JellyfinClient, 'setWatched' | 'localTrailers'>
  readonly title: MediaItem
  readonly video: MediaItem | null
  readonly onPlay: (video: MediaItem) => void
  readonly onPlayTrailer: (trailer: MediaItem) => void
  readonly onWatchedSaved: () => void
  readonly onProblem: (problem: string) => void
}

type ImmediateAction = Exclude<MoreAction, 'version'>

function useMoreActions({
  client,
  title,
  video,
  onPlay,
  onPlayTrailer,
  onWatchedSaved,
  onProblem
}: ActionOptions): Readonly<Record<ImmediateAction, () => void>> {
  const strings = useStrings()

  const toggleWatched = async () => {
    await client.setWatched(title.Id, !isWatched(title))
    onWatchedSaved()
  }

  const playTrailer = async () => {
    const [trailer] = await client.localTrailers(title.Id)
    if (trailer) onPlayTrailer(trailer)
    else onProblem(strings.notInLibrary)
  }

  const reporting = (act: () => Promise<void>) => () => {
    act().catch((error: unknown) => onProblem(problemText(error, strings)))
  }

  return {
    beginning: () => {
      if (video) onPlay(fromBeginning(video))
    },
    watched: reporting(toggleWatched),
    trailer: reporting(playTrailer)
  }
}

export { useMoreActions, type ActionOptions }
