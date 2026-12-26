import assert from 'node:assert/strict'
import { test } from 'node:test'

import { addJump } from '@/player/jump-total.ts'

test('quick jumps the same way add up', () => {
  assert.equal(addJump(null, 30), 30)
  assert.equal(addJump(30, 30), 60)
  assert.equal(addJump(-10, -10), -20)
})

test('a jump the other way starts again', () => {
  assert.equal(addJump(60, -10), -10)
  assert.equal(addJump(-20, 30), 30)
})
