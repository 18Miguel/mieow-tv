import { MENU_LEFT, MENU_WIDTH } from '@/shared/ui/menu-size.ts'

import { CARD_STEP } from './card-size.ts'

const SCREEN_WIDTH = 1920
const MARGIN = 80
const ROW_HEIGHT = 324
const BUTTONS_BOTTOM = 147
const BUTTONS_HEIGHT = 82
const ROOM_ABOVE_BUTTONS = 62
const DRAWN_ABOVE = 4
const DRAWN_BELOW = 2

function scrolledBy(focusedRow: number | null): number {
  return focusedRow === null ? 0 : (focusedRow + 1) * ROW_HEIGHT
}

function isNearFocus(row: number, focusedRow: number): boolean {
  const distance = row - focusedRow
  return -DRAWN_ABOVE <= distance && distance <= DRAWN_BELOW
}

function menuLeft(index: number, cards: number): number {
  const rowWidth = SCREEN_WIDTH - 2 * MARGIN
  const furthest = Math.max(0, cards * CARD_STEP - rowWidth)
  const scrolled = Math.min(Math.max(0, index - 1) * CARD_STEP, furthest)
  const cardLeft = MARGIN + index * CARD_STEP - scrolled
  return Math.min(cardLeft, SCREEN_WIDTH - MARGIN - MENU_WIDTH - MENU_LEFT)
}

export {
  BUTTONS_BOTTOM,
  BUTTONS_HEIGHT,
  ROOM_ABOVE_BUTTONS,
  ROW_HEIGHT,
  isNearFocus,
  menuLeft,
  scrolledBy
}
