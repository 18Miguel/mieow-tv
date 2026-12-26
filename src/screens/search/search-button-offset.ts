import type { MainScreen } from '@/widgets/main/main-screens.ts'

const WITHOUT_DISCOVER = 92
const HALF_OF_DISCOVER = 116

function searchButtonOffset(screens: readonly MainScreen[]): number {
  return screens.includes('discover')
    ? WITHOUT_DISCOVER + HALF_OF_DISCOVER
    : WITHOUT_DISCOVER
}

export { searchButtonOffset }
