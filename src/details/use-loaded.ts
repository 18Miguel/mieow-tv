import { useEffect, useState } from 'react'

import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'

interface Loaded<Value> {
  readonly value: Value | null
  readonly problem: string | null
  readonly isLoading: boolean
}

const LOADING = { value: null, problem: null, isLoading: true }

function useLoaded<Value>(load: () => Promise<Value>): Loaded<Value> {
  const strings = useStrings()
  const [answer, setAnswer] = useState<
    (Loaded<Value> & { readonly load: () => Promise<Value> }) | null
  >(null)

  useEffect(() => {
    let wanted = true
    load().then(
      (value) => {
        if (wanted) setAnswer({ load, value, problem: null, isLoading: false })
      },
      (error: unknown) => {
        if (wanted)
          setAnswer({
            load,
            value: null,
            problem: problemText(error, strings),
            isLoading: false
          })
      }
    )
    return () => {
      wanted = false
    }
  }, [load, strings])

  return answer?.load === load ? answer : LOADING
}

export { useLoaded }
