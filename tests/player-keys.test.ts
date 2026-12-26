import assert from 'node:assert/strict'
import { test } from 'node:test'

import { playerActionFor } from '@/player/player-keys.ts'

const HIDDEN = { controlsShown: false, skipShown: false }
const SHOWN = { controlsShown: true, skipShown: false }

test('with the controls hidden, Left and Right jump and OK pauses and shows them', () => {
  assert.equal(playerActionFor('left', HIDDEN), 'jumpBack')
  assert.equal(playerActionFor('right', HIDDEN), 'jumpForward')
  assert.equal(playerActionFor('select', HIDDEN), 'pauseAndShowControls')
})

test('with the controls hidden, Up and Down show them without pausing', () => {
  assert.equal(playerActionFor('up', HIDDEN), 'showControls')
  assert.equal(playerActionFor('down', HIDDEN), 'showControls')
})

test('with the controls hidden, OK presses the skip button while it is there', () => {
  const withSkip = { controlsShown: false, skipShown: true }
  assert.equal(playerActionFor('select', withSkip), 'skipSegment')
  assert.equal(playerActionFor('left', withSkip), 'jumpBack')
  assert.equal(playerActionFor('playPause', withSkip), 'togglePlay')
})

test('with the controls shown, OK is left to the focused control even while a segment can be skipped', () => {
  assert.equal(
    playerActionFor('select', { controlsShown: true, skipShown: true }),
    null
  )
})

test('with the controls shown, the arrows and OK are left to the focused control', () => {
  for (const key of ['left', 'right', 'up', 'down', 'select'])
    assert.equal(playerActionFor(key, SHOWN), null)
})

test('Play, Pause, Play/Pause, rewind and fast forward work with the controls hidden or shown', () => {
  for (const controls of [HIDDEN, SHOWN]) {
    assert.equal(playerActionFor('playPause', controls), 'togglePlay')
    assert.equal(playerActionFor('play', controls), 'play')
    assert.equal(playerActionFor('pause', controls), 'pauseAndShowControls')
    assert.equal(playerActionFor('rewind', controls), 'jumpBack')
    assert.equal(playerActionFor('fastForward', controls), 'jumpForward')
  }
})

test('any other key does nothing', () => {
  assert.equal(playerActionFor('red', HIDDEN), null)
  assert.equal(playerActionFor('red', SHOWN), null)
})
