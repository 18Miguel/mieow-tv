import { useMemo } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type Segment, findSegments } from '@/shared/jellyfin/segments.ts'
import { useOptional } from '@/shared/use-optional.ts'

const NO_SEGMENTS: readonly Segment[] = []

function useSegments(
  client: Pick<JellyfinClient, 'mediaSegments'>,
  sourceId: string | undefined
): readonly Segment[] {
  return useOptional(
    useMemo(
      () =>
        sourceId === undefined ? null : () => findSegments(client, sourceId),
      [client, sourceId]
    ),
    NO_SEGMENTS,
    '[player] no segments'
  )
}

export { useSegments }
