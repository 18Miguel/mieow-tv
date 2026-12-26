type PlayerAction =
  | 'togglePlay'
  | 'play'
  | 'jumpBack'
  | 'jumpForward'
  | 'pauseAndShowControls'
  | 'showControls'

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

function playerActionFor(
  key: string,
  controlsShown: boolean
): PlayerAction | null {
  const always = ALWAYS[key]
  if (always) return always
  return controlsShown ? null : (WITH_CONTROLS_HIDDEN[key] ?? null)
}

export { playerActionFor, type PlayerAction }
