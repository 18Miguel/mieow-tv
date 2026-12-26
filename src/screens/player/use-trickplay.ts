import { useMemo } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type Trickplay, findTrickplay } from '@/shared/jellyfin/trickplay.ts'
import { useOptional } from '@/shared/use-optional.ts'

import { PREVIEW_WIDTH } from './scrub.ts'

function useTrickplay(
  client: Pick<JellyfinClient, 'item' | 'trickplaySheetUrl'>,
  itemId: string,
  sourceId: string | undefined
): Trickplay | null {
  return useOptional(
    useMemo(
      () =>
        sourceId === undefined
          ? null
          : () => findTrickplay(client, itemId, sourceId, PREVIEW_WIDTH),
      [client, itemId, sourceId]
    ),
    null,
    '[player] no trickplay'
  )
}

export { useTrickplay }
