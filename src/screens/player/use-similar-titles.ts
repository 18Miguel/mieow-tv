import { useCallback } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useOptional } from '@/shared/use-optional.ts'

const SIMILAR_SHOWN = 20
const NO_TITLES: readonly MediaItem[] = []

function useSimilarTitles(
  client: Pick<JellyfinClient, 'similarTitles'>,
  itemId: string
): readonly MediaItem[] {
  return useOptional(
    useCallback(
      () => client.similarTitles(itemId, SIMILAR_SHOWN),
      [client, itemId]
    ),
    NO_TITLES,
    '[player] no similar titles'
  )
}

export { useSimilarTitles }
