import {
  isWatched,
  playedFractionOf,
  unwatchedEpisodes
} from '@/shared/jellyfin/progress.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { PosterItem } from '@/shared/ui/poster-row.tsx'

function posterItem(
  title: Pick<MediaItem, 'Id' | 'Name' | 'RunTimeTicks' | 'UserData'>,
  uri: string | null
): PosterItem {
  return {
    id: title.Id,
    name: title.Name,
    uri,
    playedFraction: playedFractionOf(title),
    watched: isWatched(title),
    unwatched: unwatchedEpisodes(title)
  }
}

export { posterItem }
