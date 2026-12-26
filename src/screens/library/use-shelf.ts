import { useEffect, useRef } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Listing } from '@/shared/jellyfin/listing.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { useMessage } from '@/shared/ui/use-message.ts'

import {
  PAGE,
  type Shelf,
  fillShelf,
  isRunningOut,
  pageOf,
  readMore,
  refreshShelf,
  stalePage
} from './shelf.ts'

interface Options {
  readonly client: Pick<JellyfinClient, 'titlesIn'>
  readonly listing: Listing
  readonly shelf: Shelf | undefined
  readonly index: number
  readonly onShelf: (shelf: Shelf) => void
}

function useShelf({ client, listing, shelf, index, onShelf }: Options) {
  const strings = useStrings()
  const [problem, showProblem] = useMessage()
  const isShown = useRef(false)
  const isReading = useRef(false)
  const freshPages = useRef(new Set<number>())

  const read = async (page: number, reading: Promise<Shelf>) => {
    isReading.current = true
    try {
      const next = await reading
      isReading.current = false
      freshPages.current.add(page)
      if (isShown.current) onShelf(next)
    } catch (error) {
      isReading.current = false
      if (isShown.current) showProblem(problemText(error, strings))
    }
  }

  const readWhatIsMissing = () => {
    if (!shelf) return read(0, fillShelf(client, listing))
    if (isRunningOut(shelf, index))
      return read(pageOf(shelf.read), readMore(client, listing, shelf))
    const page = stalePage(shelf, index, freshPages.current)
    return page === null
      ? null
      : read(page, refreshShelf(client, listing, shelf, page * PAGE))
  }

  useEffect(() => {
    isShown.current = true
    return () => {
      isShown.current = false
    }
  }, [])

  useEffect(() => {
    if (!isReading.current) void readWhatIsMissing()
  })

  return { problem }
}

export { useShelf }
