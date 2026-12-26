import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type Trickplay, findTrickplay } from '@/shared/jellyfin/trickplay.ts'

import { PREVIEW_WIDTH } from './scrub.ts'

function useTrickplay(
  client: Pick<JellyfinClient, 'item' | 'trickplaySheetUrl'>,
  itemId: string,
  sourceId: string | undefined
): Trickplay | null {
  const [trickplay, setTrickplay] = useState<Trickplay | null>(null)

  useEffect(() => {
    setTrickplay(null)
    if (sourceId === undefined) return
    let wanted = true
    findTrickplay(client, itemId, sourceId, PREVIEW_WIDTH).then(
      (found) => {
        if (wanted) setTrickplay(found)
      },
      (error: unknown) => console.warn('[player] no trickplay', error)
    )
    return () => {
      wanted = false
    }
  }, [client, itemId, sourceId])

  return trickplay
}

export { useTrickplay }
