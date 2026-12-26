import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'

import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { useMessage } from '@/shared/ui/use-message.ts'

import {
  type DiscoverReader,
  type DiscoverTitles,
  NO_TITLES,
  loadDiscoverRows
} from './discover-rows.ts'

type ChangeDiscoverTitles = Dispatch<SetStateAction<DiscoverTitles | null>>

function useDiscoverRows(
  seerr: DiscoverReader,
  onTitles: ChangeDiscoverTitles
) {
  const strings = useStrings()
  const [problem, setProblem] = useState<string | null>(null)
  const [notice, showNotice] = useMessage()

  useEffect(() => {
    let wanted = true
    void loadDiscoverRows(seerr).then(({ titles, errors }) => {
      if (!wanted) return
      onTitles((last) => ({ ...NO_TITLES, ...last, ...titles }))
      const found = errors.length > 0 ? problemText(errors[0], strings) : null
      setProblem(found)
      showNotice(found)
    })
    return () => {
      wanted = false
    }
  }, [seerr, onTitles, showNotice, strings])

  return { problem, notice }
}

export { useDiscoverRows, type ChangeDiscoverTitles }
