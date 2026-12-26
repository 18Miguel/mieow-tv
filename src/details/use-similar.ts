import { useCallback } from 'react'

import type { SimilarTo } from '@/jellyfin/similar.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useLoaded } from '@/titles/use-loaded.ts'

function useSimilar(similarTo: SimilarTo, titleId: string) {
  return useLoaded(
    useCallback(
      () =>
        similarTo(titleId).catch((error: unknown): readonly MediaItem[] => {
          console.warn('[details] no similar titles', error)
          return []
        }),
      [similarTo, titleId]
    )
  )
}

export { useSimilar }
