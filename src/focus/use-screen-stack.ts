import { useEffect, useState } from 'react'
import { BackHandler } from 'react-native'

import type { Places } from './moves.ts'
import {
  type ScreenStack,
  changeFrom,
  closeScreen,
  goBack,
  openScreen,
  replaceScreen,
  startAt,
  switchScreen
} from './screen-stack.ts'

function useScreenStack<Screen>(first: Screen) {
  const [stack, changeStack] = useState(() => startAt(first))
  const canGoBack = goBack(stack) !== null

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      changeStack((current) => goBack(current) ?? current)
      return canGoBack
    })
    return () => back.remove()
  }, [canGoBack])

  const { screen } = stack.top
  const changeFromHere = (
    change: (stack: ScreenStack<Screen>) => ScreenStack<Screen>
  ) => changeStack((current) => changeFrom(current, screen, change))

  return {
    screen,
    depth: stack.below.length,
    focusState: { stack, changeStack },
    openScreen: (next: Screen, places?: Places) =>
      changeFromHere((current) => openScreen(current, next, places)),
    replaceScreen: (next: Screen) =>
      changeFromHere((current) => replaceScreen(current, next)),
    switchScreen: (next: Screen) =>
      changeFromHere((current) => switchScreen(current, next)),
    closeScreen: () =>
      changeFromHere((current) => closeScreen(current) ?? current)
  }
}

export { useScreenStack }
