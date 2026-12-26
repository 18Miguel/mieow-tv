import type { Segment } from '@/shared/jellyfin/segments.ts'

import { closingCredits, reaches } from './closing-credits.ts'

interface Moment {
  readonly seconds: number
  readonly duration: number | null
  readonly isFilm: boolean
  readonly hasNext: boolean
  readonly skipped: Segment | null
}

function segmentToSkip(
  segments: readonly Segment[],
  { seconds, duration, isFilm, hasNext, skipped }: Moment
): Segment | null {
  const reached = skipped && isPlaying(skipped, seconds) ? skipped.end : seconds
  const beforeNext = hasNext ? closingCredits(segments, duration) : null
  const skippable = segments.filter(
    (segment) =>
      isPlaying(segment, reached) &&
      segment !== beforeNext &&
      !(isFilm && endsFilm(segment, duration))
  )
  return skippable.at(-1) ?? null
}

function skipTarget(
  { end }: Pick<Segment, 'end'>,
  duration: number | null
): number {
  return duration === null ? end : Math.min(end, duration)
}

function isPlaying({ start, end }: Segment, seconds: number): boolean {
  return start <= seconds && seconds < end
}

function endsFilm({ kind, end }: Segment, duration: number | null): boolean {
  if (kind !== 'credits') return false
  return duration === null || reaches(end, duration)
}

export { segmentToSkip, skipTarget }
