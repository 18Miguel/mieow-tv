import type { FocusGroup, Places } from '@/shared/focus/moves.ts'
import { startingAt } from '@/shared/focus/moves.ts'

const EVERY_MAIN_SCREEN = [
  'home',
  'library',
  'discover',
  'search',
  'settings'
] as const

type MainScreen = (typeof EVERY_MAIN_SCREEN)[number]
type StepBack = 'nav-bar' | 'home' | 'ask'

interface NavBarState {
  readonly current: MainScreen
  readonly screens: readonly MainScreen[]
}

const MAIN = 'main'
const NAV_BAR = 'nav-bar'

function mainScreens(hasDiscover: boolean): readonly MainScreen[] {
  return EVERY_MAIN_SCREEN.filter(
    (screen) => screen !== 'discover' || hasDiscover
  )
}

function mainGroup(
  { current, screens }: NavBarState,
  content: FocusGroup
): FocusGroup {
  return {
    kind: 'column',
    name: MAIN,
    startsAt: content.name,
    children: [
      {
        kind: 'row',
        name: NAV_BAR,
        startsAt: current,
        children: screens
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

export {
  NAV_BAR,
  mainGroup,
  mainScreens,
  onNavBar,
  stepBack,
  type MainScreen,
  type NavBarState
}
