type PlayerAction =
  | 'togglePlay'
  | 'play'
  | 'jumpBack'
  | 'jumpForward'
  | 'pauseAndShowControls'
  | 'showControls'
  | 'skipSegment'

type KeyActions = Readonly<Partial<Record<string, PlayerAction>>>

const ALWAYS: KeyActions = {
  playPause: 'togglePlay',
  play: 'play',
  pause: 'pauseAndShowControls',
  rewind: 'jumpBack',
  fastForward: 'jumpForward'
}

const WITH_CONTROLS_HIDDEN: KeyActions = {
  left: 'jumpBack',
  right: 'jumpForward',
  select: 'pauseAndShowControls',
  up: 'showControls',
  down: 'showControls'
}

const WITH_ONLY_SKIP_SHOWN: KeyActions = {
  ...WITH_CONTROLS_HIDDEN,
  select: 'skipSegment'
}

const WITH_CONTROLS_SHOWN: KeyActions = {}

interface Shown {
  readonly controlsShown: boolean
  readonly skipShown: boolean
}

function playerActionFor(key: string, shown: Shown): PlayerAction | null {
  return ALWAYS[key] ?? actionsWith(shown)[key] ?? null
}

function actionsWith({ controlsShown, skipShown }: Shown): KeyActions {
  if (controlsShown) return WITH_CONTROLS_SHOWN
  return skipShown ? WITH_ONLY_SKIP_SHOWN : WITH_CONTROLS_HIDDEN
}

export { playerActionFor, type PlayerAction }
