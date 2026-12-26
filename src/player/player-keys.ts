type PlayerAction =
  | 'togglePlay'
  | 'play'
  | 'jumpBack'
  | 'jumpForward'
  | 'pauseAndShowControls'
  | 'showControls'
  | 'takeOffer'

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

const WITH_ONLY_OFFER_SHOWN: KeyActions = {
  ...WITH_CONTROLS_HIDDEN,
  select: 'takeOffer'
}

const WITH_CONTROLS_SHOWN: KeyActions = {}

const AFTER_THE_END: KeyActions = { select: 'takeOffer' }

interface Shown {
  readonly controlsShown: boolean
  readonly offerShown: boolean
  readonly hasEnded: boolean
}

function playerActionFor(key: string, shown: Shown): PlayerAction | null {
  if (shown.hasEnded) return AFTER_THE_END[key] ?? null
  return ALWAYS[key] ?? actionsWith(shown)[key] ?? null
}

function actionsWith({
  controlsShown,
  offerShown
}: Omit<Shown, 'hasEnded'>): KeyActions {
  if (controlsShown) return WITH_CONTROLS_SHOWN
  return offerShown ? WITH_ONLY_OFFER_SHOWN : WITH_CONTROLS_HIDDEN
}

export { playerActionFor, type PlayerAction }
