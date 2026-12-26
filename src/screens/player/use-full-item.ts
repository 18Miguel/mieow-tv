import { useCallback } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useOptional } from '@/shared/use-optional.ts'

function useFullItem(
  client: Pick<JellyfinClient, 'item'>,
  listed: MediaItem
): MediaItem {
  return useOptional(
    useCallback(() => client.item(listed.Id), [client, listed.Id]),
    listed,
    '[player] no summary'
  )
}

export { useFullItem }
