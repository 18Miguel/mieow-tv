import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { librariesOf } from '@/shared/jellyfin/library.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

import type { LibraryState } from './library-state.ts'

type ChangeLibraryState = Dispatch<SetStateAction<LibraryState>>

const RETRY_AFTER_MS = 10_000

function useLibraries(
  client: Pick<JellyfinClient, 'libraries'>,
  onChange: ChangeLibraryState
) {
  const strings = useStrings()
  const [problem, setProblem] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let wanted = true
    let retry: ReturnType<typeof setTimeout> | undefined
    librariesOf(client).then(
      (libraries) => {
        if (!wanted) return
        onChange((state) => ({ ...state, libraries }))
        setProblem(null)
      },
      (error: unknown) => {
        if (!wanted) return
        setProblem(problemText(error, strings))
        retry = setTimeout(() => setAttempt(attempt + 1), RETRY_AFTER_MS)
      }
    )
    return () => {
      wanted = false
      clearTimeout(retry)
    }
  }, [client, onChange, strings, attempt])

  return { problem }
}

export { useLibraries, type ChangeLibraryState }
