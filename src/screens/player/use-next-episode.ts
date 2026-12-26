import { useEffect, useEffectEvent, useState } from 'react'

import { useLayer } from '@/shared/focus/use-layer.ts'
import type { Segment } from '@/shared/jellyfin/segments.ts'
import { useStrings } from '@/shared/language/language-context.ts'

import { closingCredits, isNearEnd } from './closing-credits.ts'
import { NEXT_EPISODE_LAYER } from './controls-layout.ts'
import {
  type Stage,
  leavesAtEnd,
  nextEpisodeLabel,
  nextStage
} from './next-episode-stage.ts'
import type { Offer } from './offer-button.tsx'
import { useCountdown } from './use-countdown.ts'

const COUNTDOWN_SECONDS = 10

interface Options {
  readonly hasNext: boolean
  readonly playsNext: boolean
  readonly segments: readonly Segment[]
  readonly seconds: number
  readonly duration: number | null
  readonly playing: boolean
  readonly hasEnded: boolean
  readonly controlsShown: boolean
  readonly onHideControls: () => void
  readonly onPlayNext: () => void
  readonly onEnd: () => void
}

function useNextEpisode({
  hasNext,
  playsNext,
  segments,
  seconds,
  duration,
  playing,
  hasEnded,
  controlsShown,
  onHideControls,
  onPlayNext,
  onEnd
}: Options): Offer | null {
  const strings = useStrings()
  const { isOpen, open, close } = useLayer(NEXT_EPISODE_LAYER)
  const [stage, setStage] = useState<Stage>('waiting')
  const isNear =
    hasNext &&
    isNearEnd(closingCredits(segments, duration), { seconds, hasEnded })
  const { secondsLeft, restart } = useCountdown(
    COUNTDOWN_SECONDS,
    playsNext &&
      stage === 'counting' &&
      isOpen &&
      !controlsShown &&
      (playing || hasEnded),
    onPlayNext
  )

  useEffect(() => {
    const reached = nextStage(stage, { isNear, controlsShown, isOpen })
    if (reached === stage) return
    if (reached === 'counting') {
      restart()
      open()
    }
    if (reached === 'waiting') close()
    setStage(reached)
  }, [stage, isNear, controlsShown, isOpen, restart, open, close])

  const settleEnd = useEffectEvent(() => {
    if (leavesAtEnd(stage, hasNext)) onEnd()
    else if (controlsShown) onHideControls()
  })

  useEffect(() => {
    if (hasEnded) settleEnd()
  }, [hasEnded, hasNext, stage, controlsShown])

  if (!isNear) return null
  const label = nextEpisodeLabel(
    { stage, controlsShown, playsNext, secondsLeft },
    strings
  )
  return label === null ? null : { label, press: onPlayNext }
}

export { useNextEpisode }
