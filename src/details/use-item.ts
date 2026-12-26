import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'

interface LoadedItem {
  readonly item: MediaItem | null
  readonly problem: string | null
}

function useItem(
  client: Pick<JellyfinClient, 'item'>,
  itemId: string
): LoadedItem {
  const strings = useStrings()
  const [item, setItem] = useState<MediaItem | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    let wanted = true
    client.item(itemId).then(
      (loaded) => {
        if (wanted) setItem(loaded)
      },
      (error: unknown) => {
        if (wanted) setProblem(problemText(error, strings))
      }
    )
    return () => {
      wanted = false
    }
  }, [client, itemId, strings])

  return { item, problem }
}

export { useItem }
