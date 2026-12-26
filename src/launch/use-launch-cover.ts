import { useEffect, useState } from 'react'

import { LONGEST_MS, type Launch, coverStays } from './cover-stays.ts'

function useLaunchCover(launch: Omit<Launch, 'shownMs'>): boolean {
  const [shownMs, setShownMs] = useState(0)
  const [hasLeft, setHasLeft] = useState(false)
  const isUp = !hasLeft && coverStays({ ...launch, shownMs })

  useEffect(() => {
    const longest = setTimeout(() => setShownMs(LONGEST_MS), LONGEST_MS)
    return () => clearTimeout(longest)
  }, [])

  useEffect(() => {
    if (!isUp) setHasLeft(true)
  }, [isUp])

  return isUp
}

export { useLaunchCover }
