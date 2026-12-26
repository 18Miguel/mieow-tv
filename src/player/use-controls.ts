import { useEffect, useState } from 'react'

import { useLayer } from '@/focus/use-layer.ts'

const CONTROLS_LAYER = 'player-controls'
const HIDE_AFTER_MS = 5000

function useControls(playing: boolean) {
  const { isOpen, holdsFocus, open, close } = useLayer(CONTROLS_LAYER)
  const [lastKeyAt, setLastKeyAt] = useState(() => Date.now())

  useEffect(() => open(), [open])

  useEffect(() => {
    if (!holdsFocus || !playing) return
    const timer = setTimeout(close, HIDE_AFTER_MS)
    return () => clearTimeout(timer)
  }, [holdsFocus, playing, close, lastKeyAt])

  return {
    areShown: isOpen,
    show: open,
    hide: close,
    keepShown: () => setLastKeyAt(Date.now())
  }
}

export { CONTROLS_LAYER, useControls }
