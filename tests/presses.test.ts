import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pressFrom } from '@/focus/presses.ts'

test('a short press is the key itself', () => {
  assert.equal(pressFrom({ eventType: 'right', eventKeyAction: 1 }), 'right')
  assert.equal(pressFrom({ eventType: 'playPause' }), 'playPause')
})

test('a press the TV mistakes for a long one still counts, once', () => {
  assert.equal(
    pressFrom({ eventType: 'longRight', eventKeyAction: 0 }),
    'right'
  )
  assert.equal(pressFrom({ eventType: 'longRight', eventKeyAction: 1 }), null)
  assert.equal(
    pressFrom({ eventType: 'longPlayPause', eventKeyAction: 0 }),
    'playPause'
  )
})
