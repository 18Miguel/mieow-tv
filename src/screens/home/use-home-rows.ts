import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'

import { JellyfinError } from '@/shared/jellyfin/client.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { useMessage } from '@/shared/ui/use-message.ts'

import {
  type HomeCards,
  type HomeReader,
  NO_CARDS,
  loadHomeRows
} from './home-rows.ts'

const SIGNED_OUT = 401

interface Options {
  readonly client: HomeReader
  readonly onCards: Dispatch<SetStateAction<HomeCards | null>>
  readonly onSignedOut: () => void
}

function useHomeRows({ client, onCards, onSignedOut }: Options) {
  const strings = useStrings()
  const [problem, setProblem] = useState<string | null>(null)
  const [notice, showNotice] = useMessage()

  useEffect(() => {
    let wanted = true
    void loadHomeRows(client).then(({ cards, errors }) => {
      if (!wanted) return
      if (errors.some(isSignedOut)) {
        onSignedOut()
        return
      }
      onCards((last) => ({ ...NO_CARDS, ...last, ...cards }))
      const found = errors.length > 0 ? problemText(errors[0], strings) : null
      setProblem(found)
      showNotice(found)
    })
    return () => {
      wanted = false
    }
  }, [client, onCards, onSignedOut, showNotice, strings])

  return { problem, notice }
}

function isSignedOut(error: unknown): boolean {
  return error instanceof JellyfinError && error.status === SIGNED_OUT
}

export { useHomeRows }
