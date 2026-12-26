import assert from 'node:assert/strict'
import { test } from 'node:test'

import { hintShift } from '@/shared/ui/hint-shift.ts'

const BUTTON = 82

test('a hint stays centred over its button when there is room', () => {
  assert.equal(hintShift(190, BUTTON, undefined), 0)
  assert.equal(hintShift(190, BUTTON, 'right'), 0)
  assert.equal(hintShift(600, BUTTON, undefined), 0)
})

test('a hint too long to be centred lines up with the edge of its button', () => {
  assert.equal(hintShift(300, BUTTON, 'right'), -109)
  assert.equal(hintShift(300, BUTTON, 'left'), 109)
})
