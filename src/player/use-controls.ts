import { useEffect, useState } from 'react'

import { useLayer } from '../focus/use-layer.ts'

export const CONTROLS_LAYER = 'player-controls'
const HIDE_AFTER_MS = 5000

export function useControls(playing: boolean) {
  const { isOpen, open, close } = useLayer(CONTROLS_LAYER)
  const [lastKeyAt, setLastKeyAt] = useState(() => Date.now())

  useEffect(() => open(), [open])

  useEffect(() => {
    if (!isOpen || !playing) return
    const timer = setTimeout(close, HIDE_AFTER_MS)
    return () => clearTimeout(timer)
  }, [isOpen, playing, close, lastKeyAt])

  return {
    areShown: isOpen,
    show: open,
    keepShown: () => setLastKeyAt(Date.now())
  }
}
