import type { VideoPlayer } from 'expo-video'
import { useEffect, useState } from 'react'

const READ_EVERY_MS = 1000

function useBufferedTo(player: Pick<VideoPlayer, 'bufferedPosition'>): number {
  const [bufferedTo, setBufferedTo] = useState(() => player.bufferedPosition)

  useEffect(() => {
    const timer = setInterval(
      () => setBufferedTo(player.bufferedPosition),
      READ_EVERY_MS
    )
    return () => clearInterval(timer)
  }, [player])

  return bufferedTo
}

export { useBufferedTo }
