import { useCallback, useEffect, useRef, useState } from 'react'

import type { SeerrClient } from '@/shared/seerr/client.ts'
import { type TitleKey, isSettled } from '@/shared/seerr/seerr-title.ts'
import { useLoaded } from '@/widgets/titles/use-loaded.ts'

const READ_AGAIN_MS = 10_000

function useSeerrDetails(
  seerr: Pick<SeerrClient, 'details'>,
  { kind, tmdbId }: TitleKey
) {
  const isReading = useRef(false)
  const [wasRequested, setWasRequested] = useState(false)
  const load = useCallback(async () => {
    isReading.current = true
    try {
      return await seerr.details({ kind, tmdbId })
    } finally {
      isReading.current = false
    }
  }, [seerr, kind, tmdbId])
  const { value, problem, reload } = useLoaded(load)
  const title = value?.title
  const isMissingRequest = wasRequested && title?.status === null
  const isUnderWay =
    title !== undefined && (isMissingRequest || !isSettled(title))

  useEffect(() => {
    if (!isUnderWay) return
    const timer = setInterval(() => {
      if (!isReading.current) reload()
    }, READ_AGAIN_MS)
    return () => clearInterval(timer)
  }, [isUnderWay, reload])

  const readAfterRequest = () => {
    setWasRequested(true)
    reload()
  }

  return { details: value, problem, readAfterRequest }
}

export { useSeerrDetails }
