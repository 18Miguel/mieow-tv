import assert from 'node:assert/strict'
import { test } from 'node:test'

import { qualityOptions } from '@/screens/player/quality-options.ts'
import { qualityFor } from '@/shared/jellyfin/quality.ts'
import { formatsFor } from '@/shared/language/formats.ts'

const strings = { original: 'Original' }
const formats = formatsFor('en-GB')

function labelsFor(width: number, height: number): string[] {
  return qualityOptions({ width, height }, undefined, strings, formats).map(
    ({ label }) => label
  )
}

const LOW = '480p · 3 Mbps'
const MEDIUM = '720p · 8 Mbps'
const HIGH = '1080p · 20 Mbps'

test('original names its resolution, and only lower ones are listed beside it', () => {
  assert.deepEqual(labelsFor(3840, 1600), ['Original (4K)', HIGH, MEDIUM, LOW])
  assert.deepEqual(labelsFor(2560, 1440), [
    'Original (1440p)',
    HIGH,
    MEDIUM,
    LOW
  ])
  assert.deepEqual(labelsFor(1920, 800), ['Original (1080p)', MEDIUM, LOW])
  assert.deepEqual(labelsFor(1280, 528), ['Original (720p)', LOW])
  assert.deepEqual(labelsFor(720, 576), ['Original (576p)', LOW])
  assert.deepEqual(labelsFor(720, 480), ['Original (480p)'])
})

test('a picture a little larger than its resolution is not offered the same one', () => {
  assert.deepEqual(labelsFor(4096, 2160), ['Original (4K)', HIGH, MEDIUM, LOW])
  assert.deepEqual(labelsFor(1920, 1088), ['Original (1080p)', MEDIUM, LOW])
})

test('4K is a lower choice for an 8K video', () => {
  assert.deepEqual(labelsFor(7680, 4320).slice(0, 2), [
    'Original (8K)',
    '4K · 80 Mbps'
  ])
})

test('original shows the bitrate of the file when the server knows it', () => {
  const [original] = qualityOptions(
    { width: 3840, height: 2160 },
    62_400_000,
    strings,
    formats
  )
  assert.equal(original?.label, 'Original (4K) · 62.4 Mbps')
})

test('a video of unknown size plays only as the original', () => {
  assert.deepEqual(qualityOptions(null, undefined, strings, formats), [
    { key: 'original', label: 'Original' }
  ])
})

test('the chosen option gives its limits, and original gives none', () => {
  const options = qualityOptions(
    { width: 1920, height: 1080 },
    undefined,
    strings,
    formats
  )
  assert.deepEqual(
    options.map(({ key }) => qualityFor(key)),
    [
      null,
      { width: 1280, height: 720, bitrate: 8_000_000 },
      { width: 854, height: 480, bitrate: 3_000_000 }
    ]
  )
})
