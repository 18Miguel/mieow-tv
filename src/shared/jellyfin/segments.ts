import type { JellyfinClient } from './client.ts'
import { TICKS_PER_SECOND } from './time.ts'
import type { MediaSegment } from './types.ts'

type SegmentKind = 'intro' | 'recap' | 'preview' | 'credits' | 'adverts'

interface Segment {
  readonly kind: SegmentKind
  readonly start: number
  readonly end: number
}

const KINDS: Readonly<Partial<Record<string, SegmentKind>>> = {
  Intro: 'intro',
  Recap: 'recap',
  Preview: 'preview',
  Outro: 'credits',
  Commercial: 'adverts'
}

async function findSegments(
  client: Pick<JellyfinClient, 'mediaSegments'>,
  sourceId: string
): Promise<readonly Segment[]> {
  const marked = await client.mediaSegments(sourceId)
  return marked
    .flatMap(segmentFrom)
    .sort((one, other) => one.start - other.start)
    .reduce(joinOverlapping, [])
}

function segmentFrom({
  Type,
  StartTicks,
  EndTicks
}: MediaSegment): readonly Segment[] {
  const kind = KINDS[Type]
  if (!kind || EndTicks <= StartTicks) return []
  return [
    {
      kind,
      start: StartTicks / TICKS_PER_SECOND,
      end: EndTicks / TICKS_PER_SECOND
    }
  ]
}

function joinOverlapping(
  segments: readonly Segment[],
  next: Segment
): readonly Segment[] {
  const overlapped = segments.find(
    ({ kind, end }) => kind === next.kind && next.start <= end
  )
  if (!overlapped) return [...segments, next]
  const joined = { ...overlapped, end: Math.max(overlapped.end, next.end) }
  return segments.map((segment) => (segment === overlapped ? joined : segment))
}

export { findSegments, type Segment, type SegmentKind }
