import assert from 'node:assert/strict'
import { test } from 'node:test'

import { firstRowOnOpening, firstRowShowing } from '@/shared/ui/menu-size.ts'

const firstRowsAlong = (
  focusedRows: readonly number[],
  firstRow: number,
  options: number
) =>
  focusedRows.reduce<readonly number[]>(
    (shown, focusedRow) => [
      ...shown,
      firstRowShowing(focusedRow, shown.at(-1) ?? firstRow, options)
    ],
    []
  )

test('the cursor moves down the six rows of a menu before its options scroll', () => {
  assert.deepEqual(
    firstRowsAlong([1, 2, 3, 4, 5, 6, 7], 0, 10),
    [0, 0, 0, 0, 0, 1, 2]
  )
})

test('going back up, the cursor reaches the first row before the options scroll', () => {
  assert.deepEqual(
    firstRowsAlong([8, 7, 6, 5, 4, 3, 2], 4, 10),
    [4, 4, 4, 4, 4, 3, 2]
  )
})

test('a menu with room for every option never scrolls', () => {
  assert.deepEqual(firstRowsAlong([1, 2, 3], 0, 4), [0, 0, 0])
})

test('a menu opens with the chosen option in view', () => {
  assert.equal(firstRowOnOpening(0, 10), 0)
  assert.equal(firstRowOnOpening(5, 10), 3)
  assert.equal(firstRowOnOpening(9, 10), 4)
  assert.equal(firstRowOnOpening(3, 4), 0)
})

test('a menu that lost options leaves no empty rows at its end', () => {
  assert.equal(firstRowShowing(6, 4, 7), 1)
})
