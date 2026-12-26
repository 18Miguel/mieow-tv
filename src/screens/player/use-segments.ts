import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type Segment, findSegments } from '@/shared/jellyfin/segments.ts'

function useSegments(
  client: Pick<JellyfinClient, 'mediaSegments'>,
  sourceId: string | undefined
): readonly Segment[] {
  const [segments, setSegments] = useState<readonly Segment[]>([])

  useEffect(() => {
    setSegments([])
    if (sourceId === undefined) return
    let wanted = true
    findSegments(client, sourceId).then(
      (found) => {
        if (wanted) setSegments(found)
      },
      (error: unknown) => console.warn('[player] no segments', error)
    )
    return () => {
      wanted = false
    }
  }, [client, sourceId])

  return segments
}

export { useSegments }
