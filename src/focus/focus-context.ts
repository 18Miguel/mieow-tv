import { createContext, useContext } from 'react'

import type { ScreenStack } from './screen-stack.ts'

type StackChange = <Screen>(stack: ScreenStack<Screen>) => ScreenStack<Screen>

interface FocusState {
  readonly stack: ScreenStack<unknown>
  readonly changeStack: (change: StackChange) => void
}

const FocusContext = createContext<FocusState | null>(null)

const FocusProvider = FocusContext.Provider

function useFocusState(): FocusState {
  const state = useContext(FocusContext)
  if (!state) throw new Error('Focus is used outside FocusProvider.')
  return state
}

export { FocusProvider, useFocusState, type StackChange }
