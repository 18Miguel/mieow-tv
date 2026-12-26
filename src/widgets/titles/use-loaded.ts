import { useCallback, useEffect, useState } from 'react'

import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

interface Answer<Value> {
  readonly value: Value | null
  readonly problem: string | null
  readonly isLoading: boolean
}

interface Loaded<Value> extends Answer<Value> {
  readonly reload: () => void
}

const LOADING = { value: null, problem: null, isLoading: true }

function useLoaded<Value>(load: () => Promise<Value>): Loaded<Value> {
  const strings = useStrings()
  const [reloads, setReloads] = useState(0)
  const [answer, setAnswer] = useState<
    (Answer<Value> & { readonly load: () => Promise<Value> }) | null
  >(null)

  useEffect(() => {
    let wanted = true
    load().then(
      (value) => {
        if (wanted) setAnswer({ load, value, problem: null, isLoading: false })
      },
      (error: unknown) => {
        if (wanted)
          setAnswer((last) => ({
            load,
            value: last?.load === load ? last.value : null,
            problem: problemText(error, strings),
            isLoading: false
          }))
      }
    )
    return () => {
      wanted = false
    }
  }, [load, strings, reloads])

  const reload = useCallback(() => setReloads((count) => count + 1), [])

  return { ...(answer?.load === load ? answer : LOADING), reload }
}

export { useLoaded }
