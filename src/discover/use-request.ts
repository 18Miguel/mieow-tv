import { useRef, useState } from 'react'

import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'
import type { SeerrClient } from '@/seerr/client.ts'
import type { TitleKey } from '@/seerr/seerr-title.ts'
import { useMessage } from '@/ui/use-message.ts'

interface Options {
  readonly seerr: Pick<SeerrClient, 'request'>
  readonly title: TitleKey
  readonly onRequested: () => void
}

function useRequest({ seerr, title, onRequested }: Options) {
  const strings = useStrings()
  const [isSending, setIsSending] = useState(false)
  const isSent = useRef(false)
  const [message, showMessage] = useMessage()

  const send = async (seasons: readonly number[]) => {
    if (isSent.current) return
    isSent.current = true
    setIsSending(true)
    try {
      await seerr.request(title, seasons)
      showMessage(strings.requestSent)
      onRequested()
    } catch (error) {
      showMessage(problemText(error, strings))
    } finally {
      isSent.current = false
      setIsSending(false)
    }
  }

  return { send, isSending, message }
}

export { useRequest }
