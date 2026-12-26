import { useEffect, useState } from 'react'

import { isFilm } from '@/shared/jellyfin/film.ts'
import type { Segment } from '@/shared/jellyfin/segments.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'

import type { Offer } from './offer-button.tsx'
import { segmentToSkip, skipTarget } from './skip-segments.ts'

const HIDE_AFTER_MS = 8000

interface Options {
  readonly item: Pick<MediaItem, 'Type'>
  readonly hasNext: boolean
  readonly segments: readonly Segment[]
  readonly seconds: number
  readonly duration: number | null
  readonly controlsShown: boolean
  readonly onSeek: (seconds: number) => void
}

interface SkipState {
  readonly skip: Offer | null
  readonly forgetSkipped: () => void
}

function useSkip({
  item,
  hasNext,
  segments,
  seconds,
  duration,
  controlsShown,
  onSeek
}: Options): SkipState {
  const strings = useStrings()
  const [skipped, setSkipped] = useState<Segment | null>(null)
  const [timedOut, setTimedOut] = useState<Segment | null>(null)
  const segment = segmentToSkip(segments, {
    seconds,
    duration,
    isFilm: isFilm(item),
    hasNext,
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
            label: strings.skip[segment.kind],
            press: () => {
              setSkipped(segment)
              onSeek(skipTarget(segment, duration))
            }
          }
        : null,
    forgetSkipped: () => setSkipped(null)
  }
}

export { useSkip }
