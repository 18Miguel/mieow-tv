import assert from 'node:assert/strict'
import { test } from 'node:test'

import { playerActionFor } from '@/screens/player/player-keys.ts'

const HIDDEN = { controlsShown: false, offerShown: false, hasEnded: false }
const SHOWN = { ...HIDDEN, controlsShown: true }

test('with the controls hidden, Left and Right jump and OK pauses and shows them', () => {
  assert.equal(playerActionFor('left', HIDDEN), 'jumpBack')
  assert.equal(playerActionFor('right', HIDDEN), 'jumpForward')
  assert.equal(playerActionFor('select', HIDDEN), 'pauseAndShowControls')
})

test('with the controls hidden, Up and Down show them without pausing', () => {
  assert.equal(playerActionFor('up', HIDDEN), 'showControls')
  assert.equal(playerActionFor('down', HIDDEN), 'showControls')
})

test('with the controls hidden, OK presses the button on offer', () => {
  const withOffer = { ...HIDDEN, offerShown: true }
  assert.equal(playerActionFor('select', withOffer), 'takeOffer')
  assert.equal(playerActionFor('left', withOffer), 'jumpBack')
  assert.equal(playerActionFor('playPause', withOffer), 'togglePlay')
})

test('with the controls shown, OK is left to the focused control even while a button is on offer', () => {
  assert.equal(playerActionFor('select', { ...SHOWN, offerShown: true }), null)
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

test('once the video has ended, only OK does something', () => {
  const ended = { ...HIDDEN, offerShown: true, hasEnded: true }
  assert.equal(playerActionFor('select', ended), 'takeOffer')
  for (const key of ['left', 'right', 'up', 'down', 'playPause', 'rewind'])
    assert.equal(playerActionFor(key, ended), null)
})
