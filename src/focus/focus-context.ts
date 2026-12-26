import { createContext, useContext } from 'react';
import type { ScreenStack } from './screen-stack.ts';

export type StackChange = <Screen>(stack: ScreenStack<Screen>) => ScreenStack<Screen>;

interface FocusState {
  readonly stack: ScreenStack<unknown>;
  readonly changeStack: (change: StackChange) => void;
}

const FocusContext = createContext<FocusState | null>(null);

export const FocusProvider = FocusContext.Provider;

export function useFocusState(): FocusState {
  const state = useContext(FocusContext);
  if (!state) throw new Error('Focus is used outside FocusProvider.');
  return state;
}
