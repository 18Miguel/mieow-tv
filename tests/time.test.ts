import assert from 'node:assert/strict'
import { test } from 'node:test'

import { secondsFromTicks } from '@/shared/jellyfin/time.ts'

test('a length from the server is read in seconds', () => {
  assert.equal(secondsFromTicks(72_000_000_000), 7200)
})

test('a length the server leaves out or gives as zero is unknown', () => {
  assert.equal(secondsFromTicks(undefined), null)
  assert.equal(secondsFromTicks(0), null)
})
