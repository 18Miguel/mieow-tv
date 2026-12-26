import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  BUTTONS_BOTTOM,
  isNearFocus,
  scrolledBy
} from '@/details/season-scroll.ts'

const SCREEN = 1080
const BUTTON_ROW_HEIGHT = 82
const PICTURE_MIDDLE_IN_SEASON = 136

test('each season is one row further, and the buttons are at the start', () => {
  assert.equal(scrolledBy(null), 0)
  assert.deepEqual([0, 1, 2].map(scrolledBy), [324, 648, 972])
})

test('the focus stays at one height, on the buttons and on every season', () => {
  const buttonMiddle = SCREEN - BUTTONS_BOTTOM - BUTTON_ROW_HEIGHT / 2
  assert.equal(buttonMiddle, 892)
  for (const index of [0, 1, 7]) {
    const seasonTop = SCREEN + index * 324 - scrolledBy(index)
    assert.equal(seasonTop + PICTURE_MIDDLE_IN_SEASON, buttonMiddle)
  }
})

test('only the seasons on the screen, or about to be, are drawn', () => {
  const drawn = Array.from({ length: 12 }, (_, at) => at).filter((at) =>
    isNearFocus(at, 6)
  )
  assert.deepEqual(drawn, [2, 3, 4, 5, 6, 7, 8])
})
