import assert from 'node:assert/strict'
import { test } from 'node:test'

import { closingCredits, isNearEnd } from '@/screens/player/closing-credits.ts'
import type { Segment } from '@/shared/jellyfin/segments.ts'

const credits: Segment = { kind: 'credits', start: 2400, end: 2500 }
const preview: Segment = { kind: 'preview', start: 2500, end: 2560 }

test('credits that run to the end, or stop up to 2 seconds before it, close the episode', () => {
  assert.equal(closingCredits([credits], 2500), credits)
  assert.equal(closingCredits([credits], 2502), credits)
  assert.equal(closingCredits([credits], 2503), null)
})

test('credits followed only by a preview close the episode', () => {
  assert.equal(closingCredits([credits, preview], 2560), credits)
  assert.equal(closingCredits([credits, preview], 2562), credits)
})

test('a scene around the preview keeps the credits from closing the episode', () => {
  assert.equal(closingCredits([credits, preview], 2600), null)
  const latePreview: Segment = { ...preview, start: 2530 }
  assert.equal(closingCredits([credits, latePreview], 2560), null)
})

test('anything but a preview after the credits keeps them from closing the episode', () => {
  const adverts: Segment = { ...preview, kind: 'adverts' }
  assert.equal(closingCredits([credits, adverts], 2560), null)
})

test('only the last of several credits closes the episode', () => {
  const early: Segment = { kind: 'credits', start: 100, end: 160 }
  assert.equal(closingCredits([early, credits], 2500), credits)
})

test('nothing closes an episode without credits or without a known length', () => {
  assert.equal(closingCredits([], 2500), null)
  assert.equal(closingCredits([preview], 2560), null)
  assert.equal(closingCredits([credits], null), null)
})

test('the next episode is near from the start of the closing credits', () => {
  const at = (seconds: number) =>
    isNearEnd(credits, { seconds, hasEnded: false })
  assert.equal(at(2399.9), false)
  assert.equal(at(2400), true)
  assert.equal(at(2550), true)
})

test('without closing credits, the next episode is near only once this one has ended', () => {
  assert.equal(isNearEnd(null, { seconds: 2499, hasEnded: false }), false)
  assert.equal(isNearEnd(null, { seconds: 2499, hasEnded: true }), true)
})
