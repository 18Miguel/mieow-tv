import { formatTime } from '@/shared/jellyfin/time.ts'

interface TimelineTimes {
  readonly elapsed: string
  readonly remaining: string | null
  readonly playedFraction: number
}

function timelineTimes(
  seconds: number,
  duration: number | null
): TimelineTimes {
  const elapsed = formatTime(seconds)
  if (duration === null) return { elapsed, remaining: null, playedFraction: 0 }
  const secondsLeft = Math.floor(duration) - Math.floor(seconds)
  return {
    elapsed,
    remaining: `-${formatTime(secondsLeft)}`,
    playedFraction: Math.min(1, seconds / duration)
  }
}

export { timelineTimes }
