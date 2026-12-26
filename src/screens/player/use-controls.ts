import { useCallback, useEffect, useState } from 'react'

import { startingAt } from '@/shared/focus/moves.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'

import { CONTROLS_COLUMN, CONTROLS_LAYER, TIMELINE } from './controls-layout.ts'

const HIDE_AFTER_MS = 5000

function useControls(playing: boolean) {
  const { isOpen, holdsFocus, open, close } = useLayer(CONTROLS_LAYER)
  const [lastKeyAt, setLastKeyAt] = useState(() => Date.now())

  const show = useCallback(
    () => open(startingAt(CONTROLS_COLUMN, TIMELINE)),
    [open]
  )

  useEffect(() => show(), [show])

  useEffect(() => {
    if (!holdsFocus || !playing) return
    const timer = setTimeout(close, HIDE_AFTER_MS)
    return () => clearTimeout(timer)
  }, [holdsFocus, playing, close, lastKeyAt])

  return {
    areShown: isOpen,
    show,
    hide: close,
    keepShown: () => setLastKeyAt(Date.now())
  }
}

export { useControls }
