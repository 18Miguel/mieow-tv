import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { isFilm } from '@/jellyfin/film.ts'
import type { Segment, SegmentKind } from '@/jellyfin/segments.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { segmentToSkip, skipTarget } from './skip-segments.ts'
import { useSegments } from './use-segments.ts'

const HIDE_AFTER_MS = 8000

interface Options {
  readonly client: Pick<JellyfinClient, 'mediaSegments'>
  readonly item: Pick<MediaItem, 'Type'>
  readonly sourceId: string | undefined
  readonly seconds: number
  readonly duration: number | null
  readonly controlsShown: boolean
  readonly onSeek: (seconds: number) => void
}

interface SkipState {
  readonly skip: Skip | null
  readonly forgetSkipped: () => void
}

interface Skip {
  readonly kind: SegmentKind
  readonly press: () => void
}

function useSkip({
  client,
  item,
  sourceId,
  seconds,
  duration,
  controlsShown,
  onSeek
}: Options): SkipState {
  const segments = useSegments(client, sourceId)
  const [skipped, setSkipped] = useState<Segment | null>(null)
  const [timedOut, setTimedOut] = useState<Segment | null>(null)
  const segment = segmentToSkip(segments, {
    seconds,
    duration,
    isFilm: isFilm(item),
    skipped
  })

  useEffect(() => {
    if (!segment) return
    const timer = setTimeout(() => setTimedOut(segment), HIDE_AFTER_MS)
    return () => {
      clearTimeout(timer)
      setTimedOut(null)
    }
  }, [segment])

  const isShown = controlsShown || segment !== timedOut
  return {
    skip:
      segment && isShown
        ? {
            kind: segment.kind,
            press: () => {
              setSkipped(segment)
              onSeek(skipTarget(segment, duration))
            }
          }
        : null,
    forgetSkipped: () => setSkipped(null)
  }
}

export { useSkip, type Skip }
