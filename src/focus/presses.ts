interface KeyEvent {
  readonly eventType: string
  readonly eventKeyAction?: number
}

const HOLD_STARTED = 0

export function pressFrom(event: KeyEvent): string | null {
  const held = /^long([A-Z].*)$/.exec(event.eventType)?.[1]
  if (held === undefined) return event.eventType
  if (event.eventKeyAction !== HOLD_STARTED) return null
  return held.charAt(0).toLowerCase() + held.slice(1)
}
