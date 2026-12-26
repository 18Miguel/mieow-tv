import { useState } from 'react'
import { useTVEventHandler } from 'react-native'

import { heldKeyFrom } from './presses.ts'

export function useHeldKey(): string | null {
  const [heldKey, setHeldKey] = useState<string | null>(null)
  useTVEventHandler((event) => setHeldKey(heldKeyFrom(event)))
  return heldKey
}
