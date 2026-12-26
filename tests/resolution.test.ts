import assert from 'node:assert/strict'
import { test } from 'node:test'

import { resolutionName } from '@/shared/jellyfin/resolution.ts'

test('a wide or a narrow film has the name of the resolution it was made for', () => {
  assert.equal(resolutionName({ width: 3840, height: 1600 }), '4K')
  assert.equal(resolutionName({ width: 2560, height: 1440 }), '1440p')
  assert.equal(resolutionName({ width: 1920, height: 800 }), '1080p')
  assert.equal(resolutionName({ width: 1440, height: 1080 }), '1080p')
  assert.equal(resolutionName({ width: 1280, height: 528 }), '720p')
  assert.equal(resolutionName({ width: 720, height: 576 }), '576p')
})
