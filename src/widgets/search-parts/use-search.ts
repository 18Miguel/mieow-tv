import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'

import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { useMessage } from '@/shared/ui/use-message.ts'

import { type SearchState, withFailure, withFound } from './search-state.ts'
import { type FindTitles, startSearch } from './start-search.ts'

type ChangeSearchState<Title> = Dispatch<SetStateAction<SearchState<Title>>>

interface Failure {
  readonly term: string
  readonly text: string
}

function useSearch<Title>(
  find: FindTitles<Title>,
  term: string,
  onChange: ChangeSearchState<Title>
) {
  const strings = useStrings()
  const [failure, setFailure] = useState<Failure | null>(null)
  const [notice, showNotice] = useMessage()

  useEffect(() => {
    if (term === '') return
    return startSearch({
      find,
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
  }, [find, term, onChange, showNotice, strings])

  return { problem: failure?.term === term ? failure.text : null, notice }
}

export { useSearch, type ChangeSearchState }
