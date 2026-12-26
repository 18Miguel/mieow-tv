import { useCallback } from 'react'

import { useFocusState } from './focus-context.ts'
import type { Places } from './moves.ts'
import {
  closeLayer,
  focusedLayer,
  isLayerOpen,
  openLayer
} from './screen-stack.ts'

function useLayer(name: string) {
  const { stack, changeStack } = useFocusState()
  const open = useCallback(
    (places?: Places) =>
      changeStack((current) => openLayer(current, name, places)),
    [changeStack, name]
  )
  const close = useCallback(
    () => changeStack((current) => closeLayer(current, name)),
    [changeStack, name]
  )
  return {
    isOpen: isLayerOpen(stack, name),
    holdsFocus: focusedLayer(stack) === name,
    open,
    close
  }
}

export { useLayer }
