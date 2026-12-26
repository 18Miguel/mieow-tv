import { useCallback } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { type SeriesReader, seasonsOf, videoToPlay } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useLoaded } from '@/titles/use-loaded.ts'

interface SeriesDetails {
  readonly series: MediaItem
  readonly toPlay: MediaItem | null
}

function useSeries(
  client: SeriesReader & Pick<JellyfinClient, 'item'>,
  listed: MediaItem
) {
  const load = useCallback(async (): Promise<SeriesDetails> => {
    const [series, toPlay] = await Promise.all([
      client.item(listed.Id),
      videoToPlay(client, listed)
    ])
    return { series, toPlay }
  }, [client, listed])
  return useLoaded(load)
}

function useSeasons(
  client: Pick<JellyfinClient, 'seasons' | 'episodes'>,
  seriesId: string
) {
  return useLoaded(
    useCallback(() => seasonsOf(client, seriesId), [client, seriesId])
  )
}

export { useSeasons, useSeries }
