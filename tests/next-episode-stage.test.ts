import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  leavesAtEnd,
  nextEpisodeLabel,
  nextStage
} from '@/screens/player/next-episode-stage.ts'
import { STRINGS } from '@/shared/language/strings.ts'

const near = { isNear: true, controlsShown: false, isOpen: true }

test('the countdown starts near the end, once the controls are out of the way', () => {
  const before = { ...near, isOpen: false }
  assert.equal(nextStage('waiting', { ...before, isNear: false }), 'waiting')
  assert.equal(
    nextStage('waiting', { ...before, controlsShown: true }),
    'waiting'
  )
  assert.equal(nextStage('waiting', before), 'counting')
})

test('opening the controls does not cancel the countdown', () => {
  assert.equal(
    nextStage('counting', { ...near, controlsShown: true }),
    'counting'
  )
})

test('going back to before the credits lets the countdown start again later', () => {
  assert.equal(nextStage('counting', { ...near, isNear: false }), 'waiting')
})

test('seeking out of the credits from the controls leaves the controls open', () => {
  const sought = { ...near, isNear: false }
  assert.equal(
    nextStage('counting', { ...sought, controlsShown: true }),
    'counting'
  )
  assert.equal(nextStage('counting', sought), 'waiting')
})

test('Back cancels the countdown for the rest of the episode', () => {
  const closed = { ...near, isOpen: false }
  assert.equal(nextStage('counting', closed), 'cancelled')
  assert.equal(nextStage('cancelled', closed), 'cancelled')
  assert.equal(
    nextStage('cancelled', { ...closed, isNear: false }),
    'cancelled'
  )
})

test('the end returns to Details after cancelling, or when nothing follows', () => {
  assert.equal(leavesAtEnd('cancelled', true), true)
  assert.equal(leavesAtEnd('waiting', false), true)
  assert.equal(leavesAtEnd('waiting', true), false)
  assert.equal(leavesAtEnd('counting', true), false)
})

test('the offer counts down only when the next episode plays by itself', () => {
  const label = (options: Partial<Parameters<typeof nextEpisodeLabel>[0]>) =>
    nextEpisodeLabel(
      {
        stage: 'counting',
        controlsShown: false,
        playsNext: true,
        secondsLeft: 7,
        ...options
      },
      STRINGS['en-GB']
    )
  assert.equal(label({}), 'Next episode in 7')
  assert.equal(label({ playsNext: false }), 'Next episode')
  assert.equal(label({ controlsShown: true }), 'Next episode')
  assert.equal(label({ stage: 'cancelled' }), null)
  assert.equal(label({ stage: 'cancelled', playsNext: false }), null)
})
