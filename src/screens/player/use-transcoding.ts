import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import type { TranscodingInfo } from '@/shared/jellyfin/types.ts'

const ASK_EVERY_MS = 3000

function useTranscoding(
  client: Pick<JellyfinClient, 'transcoding'>,
  plan: Pick<PlaybackPlan, 'method' | 'url'> | null
): TranscodingInfo | null {
  const [sent, setSent] = useState<TranscodingInfo | null>(null)
  const convertedUrl = plan?.method === 'Transcode' ? plan.url : null

  useEffect(() => {
    setSent(null)
    if (convertedUrl === null) return
    let wanted = true
    const ask = () =>
      client.transcoding().then(
        (answer) => {
          if (wanted) setSent(answer)
        },
        (error: unknown) =>
          console.warn('[player] no transcoding details', error)
      )
    void ask()
    const timer = setInterval(ask, ASK_EVERY_MS)
    return () => {
      wanted = false
      clearInterval(timer)
    }
  }, [client, convertedUrl])

  return sent
}

export { useTranscoding }
