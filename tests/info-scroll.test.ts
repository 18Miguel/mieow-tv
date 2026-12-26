import assert from 'node:assert/strict'
import { test } from 'node:test'

import { scrolledTo } from '@/player/info-scroll.ts'

const heights = { content: 1000, shown: 700 }

test('Up and Down move through a panel taller than its space', () => {
  assert.equal(scrolledTo(0, 'down', heights), 200)
  assert.equal(scrolledTo(200, 'up', heights), 0)
})

test('the panel stops at its first and last line', () => {
  assert.equal(scrolledTo(200, 'down', heights), 300)
  assert.equal(scrolledTo(100, 'up', heights), 0)
})

test('a panel that fits does not move', () => {
  assert.equal(scrolledTo(0, 'down', { content: 500, shown: 500 }), 0)
  assert.equal(scrolledTo(0, 'down', { content: 400, shown: 500 }), 0)
})

test('other keys do not move the panel', () => {
  assert.equal(scrolledTo(100, 'left', heights), 100)
})
