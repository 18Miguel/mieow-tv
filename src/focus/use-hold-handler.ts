import { useEffect, useRef } from 'react'

import { holdStep } from './presses.ts'
import { useRemoteEvents } from './use-remote-events.ts'

const HOLD_AFTER_START_MS = 300

interface Actions {
  readonly onPress: () => void
  readonly onHold: () => void
}

function useHoldHandler(key: string, { onPress, onHold }: Actions) {
  const holding = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stopHolding = () => {
    if (holding.current) clearTimeout(holding.current)
    holding.current = null
  }

  const startHolding = () => {
    stopHolding()
    holding.current = setTimeout(() => {
      holding.current = null
      onHold()
    }, HOLD_AFTER_START_MS)
  }

  const release = () => {
    if (holding.current === null) return
    stopHolding()
    onPress()
  }

  useRemoteEvents((event) => {
    const step = holdStep(event, key)
    if (step === 'pressed') onPress()
    if (step === 'started') startHolding()
    if (step === 'released') release()
  })

  useEffect(
    () => () => {
      if (holding.current) clearTimeout(holding.current)
    },
    []
  )
}

export { useHoldHandler }
