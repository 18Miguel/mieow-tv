import type { Segment } from '@/jellyfin/segments.ts'

const END_OF_VIDEO_TOLERANCE_SECONDS = 2

interface Moment {
  readonly seconds: number
  readonly duration: number | null
  readonly isFilm: boolean
  readonly skipped: Segment | null
}

function segmentToSkip(
  segments: readonly Segment[],
  { seconds, duration, isFilm, skipped }: Moment
): Segment | null {
  const reached = skipped && isPlaying(skipped, seconds) ? skipped.end : seconds
  const skippable = segments.filter(
    (segment) =>
      isPlaying(segment, reached) &&
      !(isFilm && isClosingCredits(segment, duration))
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

function isClosingCredits(
  { kind, end }: Segment,
  duration: number | null
): boolean {
  if (kind !== 'credits') return false
  return duration === null || duration - end <= END_OF_VIDEO_TOLERANCE_SECONDS
}

export { segmentToSkip, skipTarget }
