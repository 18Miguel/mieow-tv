import type { FocusGroup, Focused } from '@/shared/focus/moves.ts'
import { useBackHandler } from '@/shared/focus/use-back-handler.ts'
import { useFocus } from '@/shared/focus/use-focus.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'

import { CLOSE_APP } from './close-app-question.tsx'
import {
  type MainScreen,
  type NavBarState,
  NAV_BAR,
  mainGroup,
  onNavBar,
  stepBack
} from './main-screens.ts'

interface MainNavigation extends NavBarState {
  readonly onSwitch: (screen: MainScreen) => void
}

interface Options {
  readonly navigation: MainNavigation
  readonly content: FocusGroup
  readonly onSelect?: (focused: Focused) => void
  readonly onPlay?: (focused: Focused) => void
}

function useMainFocus({
  navigation: { current, screens, onSwitch },
  content,
  onSelect,
  onPlay
}: Options) {
  const question = useLayer(CLOSE_APP)

  const openMainScreen = (name: string) => {
    const screen = screens.find((known) => known === name)
    if (screen && screen !== current) onSwitch(screen)
  }

  const focus = useFocus({
    group: mainGroup({ current, screens }, content),
    onSelect: (focused) => {
      if (focused.group === NAV_BAR) openMainScreen(focused.item)
      else onSelect?.(focused)
    },
    onPlay: (focused) => {
      if (focused.group !== NAV_BAR) onPlay?.(focused)
    }
  })
  const { focused, goTo, holdsFocus } = focus

  const goHome = () => {
    goTo(onNavBar('home'))
    onSwitch('home')
  }

  useBackHandler(() => {
    if (!holdsFocus) return false
    const step = stepBack(current, focused?.group === NAV_BAR)
    if (step === 'nav-bar') goTo(onNavBar(current))
    if (step === 'home') goHome()
    if (step === 'ask') question.open()
    return true
  })

  return focus
}

export { useMainFocus, type MainNavigation }
