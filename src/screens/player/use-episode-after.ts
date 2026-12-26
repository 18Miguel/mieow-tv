import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { episodeAfter } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

function useEpisodeAfter(
  client: Pick<JellyfinClient, 'seasons' | 'episodes'>,
  item: Pick<MediaItem, 'Id' | 'SeriesId'>
): MediaItem | null {
  const [next, setNext] = useState<MediaItem | null>(null)

  useEffect(() => {
    let wanted = true
    episodeAfter(client, item).then(
      (episode) => {
        if (wanted) setNext(episode)
      },
      (error: unknown) => console.warn('[player] no next episode', error)
    )
    return () => {
      wanted = false
    }
  }, [client, item])

  return next
}

export { useEpisodeAfter }
