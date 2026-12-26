import {
  isWatched,
  playedFractionOf,
  unwatchedEpisodes
} from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import type { PosterItem } from '@/ui/poster-row.tsx'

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
