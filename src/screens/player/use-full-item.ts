import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

function useFullItem(
  client: Pick<JellyfinClient, 'item'>,
  listed: MediaItem
): MediaItem {
  const [item, setItem] = useState(listed)

  useEffect(() => {
    let wanted = true
    client.item(listed.Id).then(
      (full) => {
        if (wanted) setItem(full)
      },
      (error: unknown) => console.warn('[player] no summary', error)
    )
    return () => {
      wanted = false
    }
  }, [client, listed.Id])

  return item
}

export { useFullItem }
