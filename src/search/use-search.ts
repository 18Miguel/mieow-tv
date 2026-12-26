import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'

import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'
import { useProblem } from '@/ui/use-problem.ts'

import { type SearchState, withFailure, withFound } from './search-state.ts'
import { type SearchReader, startSearch } from './start-search.ts'

type ChangeSearchState = Dispatch<SetStateAction<SearchState>>

interface Failure {
  readonly term: string
  readonly text: string
}

function useSearch(
  client: SearchReader,
  term: string,
  onChange: ChangeSearchState
) {
  const strings = useStrings()
  const [failure, setFailure] = useState<Failure | null>(null)
  const [notice, showNotice] = useProblem()

  useEffect(() => {
    if (term === '') return
    return startSearch({
      client,
      term,
      onFound: (found) => {
        setFailure(null)
        showNotice(null)
        onChange((last) => withFound(last, found))
      },
      onError: (error) => {
        const text = problemText(error, strings)
        setFailure({ term, text })
        showNotice(text)
        onChange((last) => withFailure(last, term))
      }
    })
  }, [client, term, onChange, showNotice, strings])

  return { problem: failure?.term === term ? failure.text : null, notice }
}

export { useSearch, type ChangeSearchState }
