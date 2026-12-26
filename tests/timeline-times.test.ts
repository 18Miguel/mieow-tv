import assert from 'node:assert/strict'
import { test } from 'node:test'

import { timelineTimes } from '@/screens/player/timeline-times.ts'

test('the timeline shows the time played, the time left and how full it is', () => {
  assert.deepEqual(timelineTimes(1800, 7200), {
    elapsed: '30:00',
    remaining: '-1:30:00',
    playedFraction: 0.25
  })
})

test('both times change at the same moment', () => {
  const { elapsed, remaining } = timelineTimes(59.9, 120.5)
  assert.equal(elapsed, '0:59')
  assert.equal(remaining, '-1:01')
})

test('a video that runs past its stated length shows nothing left', () => {
  assert.deepEqual(timelineTimes(125, 120), {
    elapsed: '2:05',
    remaining: '-0:00',
    playedFraction: 1
  })
})

test('a video of unknown length shows only the time played', () => {
  assert.deepEqual(timelineTimes(65, null), {
    elapsed: '1:05',
    remaining: null,
    playedFraction: 0
  })
})
