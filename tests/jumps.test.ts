import assert from 'node:assert/strict'
import { test } from 'node:test'

import { addJump, jumpTarget, settleDelay } from '@/screens/player/jumps.ts'

test('quick jumps the same way add up', () => {
  assert.equal(addJump(null, 30), 30)
  assert.equal(addJump(30, 30), 60)
  assert.equal(addJump(-10, -10), -20)
})

test('a jump the other way starts again', () => {
  assert.equal(addJump(60, -10), -10)
  assert.equal(addJump(-20, 30), 30)
})

test('a jump moves on from where the last one was going', () => {
  assert.equal(jumpTarget(100, 30, 7200), 130)
  assert.equal(jumpTarget(130, 30, 7200), 160)
})

test('a jump stops at the start and at the end of the video', () => {
  assert.equal(jumpTarget(4, -10, 7200), 0)
  assert.equal(jumpTarget(7190, 30, 7200), 7200)
})

test('a jump forward works before the length is known', () => {
  assert.equal(jumpTarget(100, 30, 0), 130)
})

test('a jump after a quiet moment seeks quickly', () => {
  assert.equal(settleDelay(null), 250)
  assert.equal(settleDelay(4000), 250)
})

test('more jumps soon after a seek wait longer, so seeks do not pile up', () => {
  assert.equal(settleDelay(0), 800)
  assert.equal(settleDelay(3999), 800)
})
