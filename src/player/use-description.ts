import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'

export function useDescription(
  client: Pick<JellyfinClient, 'item'>,
  itemId: string
): string | null {
  const [description, setDescription] = useState<string | null>(null)

  useEffect(() => {
    let wanted = true
    client.item(itemId).then(
      ({ Overview }) => {
        if (wanted) setDescription(Overview || null)
      },
      (error: unknown) => console.warn('[player] no description', error)
    )
    return () => {
      wanted = false
    }
  }, [client, itemId])

  return description
}
