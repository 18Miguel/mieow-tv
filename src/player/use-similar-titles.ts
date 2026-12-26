import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

const SIMILAR_SHOWN = 20

function useSimilarTitles(
  client: Pick<JellyfinClient, 'similarTitles'>,
  itemId: string
): readonly MediaItem[] {
  const [titles, setTitles] = useState<readonly MediaItem[]>([])

  useEffect(() => {
    let wanted = true
    client.similarTitles(itemId, SIMILAR_SHOWN).then(
      (similar) => {
        if (wanted) setTitles(similar)
      },
      (error: unknown) => console.warn('[player] no similar titles', error)
    )
    return () => {
      wanted = false
    }
  }, [client, itemId])

  return titles
}

export { useSimilarTitles }
