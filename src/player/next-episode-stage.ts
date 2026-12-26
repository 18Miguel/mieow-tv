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

export { leavesAtEnd, nextStage, type Stage }
