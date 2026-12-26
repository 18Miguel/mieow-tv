import { useEffect, useRef } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Library } from '@/shared/jellyfin/library.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

interface Options {
  readonly client: Pick<JellyfinClient, 'genresIn'>
  readonly library: Pick<Library, 'id' | 'holds'>
  readonly isKnown: boolean
  readonly isMenuOpen: boolean
  readonly onGenres: (libraryId: string, genres: readonly string[]) => void
  readonly onProblem: (problem: string) => void
}

function useGenres({
  client,
  library: { id, holds },
  isKnown,
  isMenuOpen,
  onGenres,
  onProblem
}: Options) {
  const strings = useStrings()
  const report = useRef({ onGenres, onProblem })

  useEffect(() => {
    report.current = { onGenres, onProblem }
  }, [onGenres, onProblem])

  useEffect(() => {
    if (isKnown && !isMenuOpen) return
    client.genresIn({ id, holds }).then(
      (genres) => report.current.onGenres(id, genres),
      (error: unknown) => {
        if (isMenuOpen) report.current.onProblem(problemText(error, strings))
      }
    )
  }, [client, id, holds, isKnown, isMenuOpen, strings])
}

export { useGenres }
