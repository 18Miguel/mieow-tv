import assert from 'node:assert/strict'
import { test } from 'node:test'

import { chooseStream } from '@/screens/player/stream-choice.ts'
import type { MediaStream } from '@/shared/jellyfin/types.ts'

const text: MediaStream = {
  Index: 3,
  Type: 'Subtitle',
  IsTextSubtitleStream: true
}
const picture: MediaStream = {
  Index: 4,
  Type: 'Subtitle',
  IsTextSubtitleStream: false
}
const playing = {
  sourceId: 'film',
  audioIndex: 1,
  subtitle: null,
  quality: null
}

test('a subtitle chosen while other audio is opening keeps that audio, and text does not wait for it', () => {
  const opening = { ...playing, audioIndex: 2 }
  for (const subtitle of [text, picture])
    assert.deepEqual(chooseStream(playing, opening, { subtitle }), {
      choice: { sourceId: 'film', audioIndex: 2, subtitle, quality: null },
      reopens: true,
      showsSubtitleAtOnce: subtitle === text
    })
})

test('audio chosen while picture subtitles are opening keeps those subtitles', () => {
  const opening = { ...playing, subtitle: picture }
  assert.deepEqual(chooseStream(playing, opening, { audioIndex: 2 }), {
    choice: {
      sourceId: 'film',
      audioIndex: 2,
      subtitle: picture,
      quality: null
    },
    reopens: true,
    showsSubtitleAtOnce: false
  })
})

test('going back to the playing track replaces the one still opening', () => {
  assert.deepEqual(
    chooseStream(playing, { ...playing, audioIndex: 2 }, { audioIndex: 1 }),
    { choice: playing, reopens: true, showsSubtitleAtOnce: true }
  )
  assert.deepEqual(
    chooseStream(
      playing,
      { ...playing, subtitle: picture },
      { subtitle: null }
    ),
    { choice: playing, reopens: true, showsSubtitleAtOnce: true }
  )
})

test('text subtitles change without reopening the stream, unlike audio and pictures', () => {
  assert.equal(chooseStream(playing, null, { subtitle: text })?.reopens, false)
  assert.equal(
    chooseStream(playing, null, { subtitle: picture })?.reopens,
    true
  )
  assert.equal(chooseStream(playing, null, { audioIndex: 2 })?.reopens, true)
})

test('choosing the current track again does nothing', () => {
  const converted = { ...playing, subtitle: picture }
  const opening = { ...playing, audioIndex: 2 }
  assert.equal(chooseStream(converted, null, { subtitle: picture }), null)
  assert.equal(chooseStream(playing, null, { audioIndex: 1 }), null)
  assert.equal(chooseStream(playing, opening, { audioIndex: 2 }), null)
})

test('a new quality reopens the stream with the same audio and subtitles', () => {
  const quality = { width: 1280, height: 720, bitrate: 8_000_000 }
  const watching = { ...playing, audioIndex: 2, subtitle: text }
  assert.deepEqual(chooseStream(watching, null, { quality }), {
    choice: { ...watching, quality },
    reopens: true,
    showsSubtitleAtOnce: true
  })
  const lowered = { ...watching, quality }
  assert.equal(chooseStream(lowered, null, { quality }), null)
  assert.deepEqual(chooseStream(lowered, null, { quality: null }), {
    choice: watching,
    reopens: true,
    showsSubtitleAtOnce: true
  })
})

test('a track chosen after the quality keeps that quality', () => {
  const quality = { width: 1280, height: 720, bitrate: 8_000_000 }
  const chosen = chooseStream({ ...playing, quality }, null, { audioIndex: 2 })
  assert.equal(chosen?.choice.quality, quality)
})
