interface KeyEvent {
  readonly eventType: string
  readonly eventKeyAction?: number
}

const HOLD_STARTED = 0
const PLAY_KEYS: readonly string[] = ['play', 'playPause']

function pressFrom(event: KeyEvent): string | null {
  return longKey(event) === null ? event.eventType : heldKeyFrom(event)
}

function heldKeyFrom(event: KeyEvent): string | null {
  return event.eventKeyAction === HOLD_STARTED ? longKey(event) : null
}

function longKey({ eventType }: KeyEvent): string | null {
  const key = /^long([A-Z].*)$/.exec(eventType)?.[1]
  return key === undefined ? null : key.charAt(0).toLowerCase() + key.slice(1)
}

function isPlayKey(key: string): boolean {
  return PLAY_KEYS.includes(key)
}

export { pressFrom, heldKeyFrom, isPlayKey }
