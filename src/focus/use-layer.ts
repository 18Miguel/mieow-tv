import { useCallback } from 'react'

import { useFocusState } from './focus-context.ts'
import { closeLayer, isLayerOpen, openLayer } from './screen-stack.ts'

export function useLayer(name: string) {
  const { stack, changeStack } = useFocusState()
  const open = useCallback(
    () => changeStack((current) => openLayer(current, name)),
    [changeStack, name]
  )
  const close = useCallback(
    () => changeStack((current) => closeLayer(current, name)),
    [changeStack, name]
  )
  return { isOpen: isLayerOpen(stack, name), open, close }
}
