import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  heldKeyFrom,
  holdStep,
  isPlayKey,
  pressFrom
} from '@/shared/focus/presses.ts'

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

test('a key is held from the start of a long press until its release', () => {
  assert.equal(
    heldKeyFrom({ eventType: 'longRight', eventKeyAction: 0 }),
    'right'
  )
  assert.equal(heldKeyFrom({ eventType: 'longRight', eventKeyAction: 1 }), null)
})

test('a short press of any key means nothing is held any more', () => {
  assert.equal(heldKeyFrom({ eventType: 'left', eventKeyAction: 1 }), null)
})

test('a key that can be held tells a short press from the start and the release of a hold', () => {
  const step = (eventType: string, eventKeyAction: number) =>
    holdStep({ eventType, eventKeyAction }, 'select')
  assert.equal(step('select', 1), 'pressed')
  assert.equal(step('longSelect', 0), 'started')
  assert.equal(step('longSelect', 1), 'released')
  assert.equal(step('longRight', 0), null)
  assert.equal(step('left', 1), null)
})

test('the remote plays a title with Play or Play/Pause, and OK is not one of them', () => {
  assert.equal(isPlayKey('playPause'), true)
  assert.equal(isPlayKey('play'), true)
  assert.equal(isPlayKey('select'), false)
  assert.equal(isPlayKey('pause'), false)
})
