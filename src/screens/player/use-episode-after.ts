import { useCallback } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { episodeAfter } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useOptional } from '@/shared/use-optional.ts'

function useEpisodeAfter(
  client: Pick<JellyfinClient, 'seasons' | 'episodes'>,
  item: Pick<MediaItem, 'Id' | 'SeriesId'>
): MediaItem | null {
  return useOptional(
    useCallback(() => episodeAfter(client, item), [client, item]),
    null,
    '[player] no next episode'
  )
}

export { useEpisodeAfter }
