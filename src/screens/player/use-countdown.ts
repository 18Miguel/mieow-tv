import { useCallback, useEffect, useEffectEvent, useState } from 'react'

function useCountdown(from: number, isRunning: boolean, onDone: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(from)

  const finish = useEffectEvent(onDone)
  const restart = useCallback(() => setSecondsLeft(from), [from])

  useEffect(() => {
    if (!isRunning) return
    const timer = setTimeout(() => {
      if (secondsLeft > 1) setSecondsLeft(secondsLeft - 1)
      else finish()
    }, 1000)
    return () => clearTimeout(timer)
  }, [isRunning, secondsLeft])

  return { secondsLeft, restart }
}

export { useCountdown }
