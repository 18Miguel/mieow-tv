import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  BUTTONS_BOTTOM,
  isNearFocus,
  menuLeft,
  scrolledBy
} from '@/widgets/titles/row-scroll.ts'

const SCREEN = 1080
const BUTTON_ROW_HEIGHT = 82
const PICTURE_MIDDLE_IN_ROW = 136

test('each row is one height further, and the buttons are at the start', () => {
  assert.equal(scrolledBy(null), 0)
  assert.deepEqual([0, 1, 2].map(scrolledBy), [324, 648, 972])
})

test('the focus stays at one height, on the buttons and on every row', () => {
  const buttonMiddle = SCREEN - BUTTONS_BOTTOM - BUTTON_ROW_HEIGHT / 2
  assert.equal(buttonMiddle, 892)
  for (const index of [0, 1, 7]) {
    const rowTop = SCREEN + index * 324 - scrolledBy(index)
    assert.equal(rowTop + PICTURE_MIDDLE_IN_ROW, buttonMiddle)
  }
})

test('only the rows on the screen, or about to be, are drawn', () => {
  const drawn = Array.from({ length: 12 }, (_, at) => at).filter((at) =>
    isNearFocus(at, 6)
  )
  assert.deepEqual(drawn, [2, 3, 4, 5, 6, 7, 8])
})

test('the menu of an episode opens above its card, wherever the row is scrolled to', () => {
  assert.equal(menuLeft(0, 20), 80)
  assert.equal(menuLeft(1, 20), 424)
  assert.equal(menuLeft(9, 20), 424)
  assert.equal(menuLeft(2, 3), 768)
})

test('the menu of the last episodes stays on the screen', () => {
  assert.equal(menuLeft(19, 20), 1153)
  assert.equal(menuLeft(4, 5), 1153)
})
