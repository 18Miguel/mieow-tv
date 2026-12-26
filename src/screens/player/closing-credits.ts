import type { Segment } from '@/shared/jellyfin/segments.ts'

const TOLERANCE_SECONDS = 2

interface Moment {
  readonly seconds: number
  readonly hasEnded: boolean
}

function closingCredits(
  segments: readonly Segment[],
  duration: number | null
): Segment | null {
  if (duration === null) return null
  return (
    segments.find(
      ({ kind, end }) =>
        kind === 'credits' &&
        reaches(endOfPreviewsAfter(end, segments), duration)
    ) ?? null
  )
}

function endOfPreviewsAfter(
  creditsEnd: number,
  segments: readonly Segment[]
): number {
  return segments
    .filter(({ kind }) => kind === 'preview')
    .reduce(
      (reached, { start, end }) =>
        reaches(reached, start) ? Math.max(reached, end) : reached,
      creditsEnd
    )
}

function reaches(end: number, next: number): boolean {
  return next - end <= TOLERANCE_SECONDS
}

function isNearEnd(
  closing: Segment | null,
  { seconds, hasEnded }: Moment
): boolean {
  return hasEnded || (closing !== null && seconds >= closing.start)
}

export { closingCredits, isNearEnd, reaches }
