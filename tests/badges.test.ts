import assert from 'node:assert/strict'
import { test } from 'node:test'

import { badges } from '@/screens/player/badges.ts'

test('the badges are the resolution and the codec of the chosen audio', () => {
  const plan = {
    pictureSize: { width: 1920, height: 1080 },
    audio: [
      { Index: 1, Type: 'Audio', Codec: 'aac' },
      { Index: 2, Type: 'Audio', Codec: 'dts' }
    ],
    audioIndex: 2
  }
  assert.deepEqual(badges(plan), ['1080p', 'DTS'])
  assert.deepEqual(badges({ pictureSize: null, audio: [], audioIndex: 1 }), [])
})
