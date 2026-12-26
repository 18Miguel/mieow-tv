import { useRef, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

import { saveFavourite } from './favourite.ts'

function useFavourite(
  client: Pick<JellyfinClient, 'setFavourite'>,
  item: Pick<MediaItem, 'Id' | 'UserData'> | null,
  onProblem: (problem: string) => void
) {
  const strings = useStrings()
  const [shown, setShown] = useState<boolean | null>(null)
  const isSaving = useRef(false)
  const isFavourite = shown ?? item?.UserData?.IsFavorite ?? false

  const toggle = async () => {
    if (item === null || isSaving.current) return
    isSaving.current = true
    try {
      await saveFavourite(client, item.Id, !isFavourite, setShown)
    } catch (error) {
      onProblem(problemText(error, strings))
    } finally {
      isSaving.current = false
    }
  }

  return { isFavourite, toggle }
}

export { useFavourite }
