import { useState } from 'react'

import { heldKeyFrom } from './presses.ts'
import { useRemoteEvents } from './use-remote-events.ts'

function useHeldKey(): string | null {
  const [heldKey, setHeldKey] = useState<string | null>(null)
  useRemoteEvents((event) => setHeldKey(heldKeyFrom(event)))
  return heldKey
}

export { useHeldKey }
