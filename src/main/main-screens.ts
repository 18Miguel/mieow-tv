import type { FocusGroup, Places } from '@/focus/moves.ts'
import { startingAt } from '@/focus/moves.ts'

const MAIN_SCREENS = ['home', 'library', 'search', 'settings'] as const

type MainScreen = (typeof MAIN_SCREENS)[number]
type StepBack = 'nav-bar' | 'home' | 'ask'

const MAIN = 'main'
const NAV_BAR = 'nav-bar'

function mainGroup(current: MainScreen, content: FocusGroup): FocusGroup {
  return {
    kind: 'column',
    name: MAIN,
    startsAt: content.name,
    children: [
      {
        kind: 'row',
        name: NAV_BAR,
        startsAt: current,
        children: MAIN_SCREENS
      },
      content
    ]
  }
}

function onNavBar(screen: MainScreen): Places {
  return { ...startingAt(MAIN, NAV_BAR), ...startingAt(NAV_BAR, screen) }
}

function stepBack(current: MainScreen, isOnNavBar: boolean): StepBack {
  if (!isOnNavBar) return 'nav-bar'
  return current === 'home' ? 'ask' : 'home'
}

export { MAIN_SCREENS, NAV_BAR, mainGroup, onNavBar, stepBack, type MainScreen }
