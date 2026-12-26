import { useEffect, useRef } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Library } from '@/jellyfin/library.ts'
import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'
import { useProblem } from '@/ui/use-problem.ts'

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
  readonly library: Library
  readonly shelf: Shelf | undefined
  readonly index: number
  readonly onShelf: (libraryId: string, shelf: Shelf) => void
}

function useShelf({ client, library, shelf, index, onShelf }: Options) {
  const strings = useStrings()
  const [problem, showProblem] = useProblem()
  const isShown = useRef(false)
  const isReading = useRef(false)
  const freshPages = useRef(new Set<number>())

  const read = async (page: number, reading: Promise<Shelf>) => {
    isReading.current = true
    try {
      const next = await reading
      isReading.current = false
      freshPages.current.add(page)
      if (isShown.current) onShelf(library.id, next)
    } catch (error) {
      isReading.current = false
      if (isShown.current) showProblem(problemText(error, strings))
    }
  }

  const readWhatIsMissing = () => {
    if (!shelf) return read(0, fillShelf(client, library))
    if (isRunningOut(shelf, index))
      return read(pageOf(shelf.read), readMore(client, library, shelf))
    const page = stalePage(shelf, index, freshPages.current)
    return page === null
      ? null
      : read(page, refreshShelf(client, library, shelf, page * PAGE))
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
