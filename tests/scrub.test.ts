import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  heldSeconds,
  previewLeft,
  scrubFrom,
  sheetsToLoad,
  wayOf
} from '@/screens/player/scrub.ts'

test('holding moves faster the longer it is held, in steps of 10 seconds', () => {
  assert.equal(heldSeconds(0), 0)
  assert.equal(heldSeconds(300), 0)
  assert.equal(heldSeconds(1000), 60)
  assert.equal(heldSeconds(2000), 360)
  assert.equal(heldSeconds(3000), 1140)
})

test('holding for six seconds crosses a two-hour film', () => {
  assert.ok(heldSeconds(6000) >= 7200)
})

test('the sheet shown is loaded with the next one in the way the marker moves', () => {
  assert.deepEqual(sheetsToLoad(1, 1, 4), [1, 2])
  assert.deepEqual(sheetsToLoad(1, -1, 4), [1, 0])
})

test('there is no next sheet past either end of the video', () => {
  assert.deepEqual(sheetsToLoad(3, 1, 4), [3])
  assert.deepEqual(sheetsToLoad(0, -1, 4), [0])
})

test('the preview is centred on the marker', () => {
  assert.equal(previewLeft(800, 320, 1760), 640)
})

test('the preview stays inside both ends of the timeline', () => {
  assert.equal(previewLeft(0, 320, 1760), 0)
  assert.equal(previewLeft(100, 320, 1760), 0)
  assert.equal(previewLeft(1760, 320, 1760), 1440)
})

test('only Left and Right move the marker', () => {
  assert.equal(wayOf('left'), -1)
  assert.equal(wayOf('right'), 1)
  assert.equal(wayOf('select'), null)
  assert.equal(wayOf(null), null)
})

test('the marker moves from where it is and stops at both ends of the video', () => {
  assert.deepEqual(scrubFrom(100, 1, 10, 7200), { target: 110, way: 1 })
  assert.deepEqual(scrubFrom(4, -1, 10, 7200), { target: 0, way: -1 })
  assert.deepEqual(scrubFrom(7195, 1, 10, 7200), { target: 7200, way: 1 })
})

test('the marker moves before the length is known', () => {
  assert.deepEqual(scrubFrom(100, 1, 10, null), { target: 110, way: 1 })
})
