import type { Strings } from '@/shared/language/strings.ts'

type Stage = 'waiting' | 'counting' | 'cancelled'

interface Situation {
  readonly isNear: boolean
  readonly controlsShown: boolean
  readonly isOpen: boolean
}

function nextStage(
  stage: Stage,
  { isNear, controlsShown, isOpen }: Situation
): Stage {
  if (stage === 'waiting')
    return isNear && !controlsShown ? 'counting' : 'waiting'
  if (stage === 'counting' && !isNear && !controlsShown) return 'waiting'
  return isOpen ? stage : 'cancelled'
}

function leavesAtEnd(stage: Stage, hasNext: boolean): boolean {
  return !hasNext || stage === 'cancelled'
}

interface OfferState {
  readonly stage: Stage
  readonly controlsShown: boolean
  readonly playsNext: boolean
  readonly secondsLeft: number
}

function nextEpisodeLabel(
  { stage, controlsShown, playsNext, secondsLeft }: OfferState,
  { nextEpisode, nextEpisodeIn }: Pick<Strings, 'nextEpisode' | 'nextEpisodeIn'>
): string | null {
  if (controlsShown) return nextEpisode
  if (stage !== 'counting') return null
  return playsNext ? nextEpisodeIn(secondsLeft) : nextEpisode
}

export { leavesAtEnd, nextEpisodeLabel, nextStage, type Stage }
