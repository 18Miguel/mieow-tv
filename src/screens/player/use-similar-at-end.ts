import { useState } from 'react'

import { useFocusState } from '@/shared/focus/focus-context.ts'
import { placesIn } from '@/shared/focus/screen-stack.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

import { SIMILAR, SUMMARY_LAYER } from './controls-layout.ts'
import { offersSimilarAtEnd } from './similar-at-end.ts'

interface Options {
  readonly item: Pick<MediaItem, 'Type'>
  readonly similar: readonly Pick<MediaItem, 'Id'>[]
  readonly hasEnded: boolean
  readonly controlsShown: boolean
  readonly onHideControls: () => void
  readonly onClose: () => void
}

interface SimilarAtEnd {
  readonly isShown: boolean
  readonly startsAt: string | undefined
  readonly settleEnd: () => void
}

function useSimilarAtEnd({
  item,
  similar,
  hasEnded,
  controlsShown,
  onHideControls,
  onClose
}: Options): SimilarAtEnd {
  const { stack } = useFocusState()
  const [startsAt, setStartsAt] = useState<string>()
  const isOffered = offersSimilarAtEnd(item, similar)

  const makeRoom = () => {
    setStartsAt(placesIn(stack, SUMMARY_LAYER)[SIMILAR]?.key)
    onHideControls()
  }

  const settleEnd = () => {
    if (!isOffered) onClose()
    else if (controlsShown) makeRoom()
  }

  return {
    isShown: hasEnded && isOffered && !controlsShown,
    startsAt,
    settleEnd
  }
}

export { useSimilarAtEnd, type SimilarAtEnd }
