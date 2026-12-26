import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { type Segment, findSegments } from '@/jellyfin/segments.ts'

function useSegments(
  client: Pick<JellyfinClient, 'mediaSegments'>,
  itemId: string
): readonly Segment[] {
  const [segments, setSegments] = useState<readonly Segment[]>([])

  useEffect(() => {
    let wanted = true
    findSegments(client, itemId).then(
      (found) => {
        if (wanted) setSegments(found)
      },
      (error: unknown) => console.warn('[player] no segments', error)
    )
    return () => {
      wanted = false
    }
  }, [client, itemId])

  return segments
}

export { useSegments }
