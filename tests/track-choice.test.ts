import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { MediaStream } from '@/jellyfin/types.ts'
import { chooseTracks } from '@/player/track-choice.ts'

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
const playing = { sourceId: 'film', audioIndex: 1, subtitle: null }

test('a subtitle chosen while other audio is opening keeps that audio, and text does not wait for it', () => {
  const opening = { ...playing, audioIndex: 2 }
  for (const subtitle of [text, picture])
    assert.deepEqual(chooseTracks(playing, opening, { subtitle }), {
      choice: { sourceId: 'film', audioIndex: 2, subtitle },
      reopens: true,
      showsSubtitleAtOnce: subtitle === text
    })
})

test('audio chosen while picture subtitles are opening keeps those subtitles', () => {
  const opening = { ...playing, subtitle: picture }
  assert.deepEqual(chooseTracks(playing, opening, { audioIndex: 2 }), {
    choice: { sourceId: 'film', audioIndex: 2, subtitle: picture },
    reopens: true,
    showsSubtitleAtOnce: false
  })
})

test('going back to the playing track replaces the one still opening', () => {
  assert.deepEqual(
    chooseTracks(playing, { ...playing, audioIndex: 2 }, { audioIndex: 1 }),
    { choice: playing, reopens: true, showsSubtitleAtOnce: true }
  )
  assert.deepEqual(
    chooseTracks(
      playing,
      { ...playing, subtitle: picture },
      { subtitle: null }
    ),
    { choice: playing, reopens: true, showsSubtitleAtOnce: true }
  )
})

test('text subtitles change without reopening the stream, unlike audio and pictures', () => {
  assert.equal(chooseTracks(playing, null, { subtitle: text })?.reopens, false)
  assert.equal(
    chooseTracks(playing, null, { subtitle: picture })?.reopens,
    true
  )
  assert.equal(chooseTracks(playing, null, { audioIndex: 2 })?.reopens, true)
})

test('choosing the current track again does nothing', () => {
  const converted = { ...playing, subtitle: picture }
  const opening = { ...playing, audioIndex: 2 }
  assert.equal(chooseTracks(converted, null, { subtitle: picture }), null)
  assert.equal(chooseTracks(playing, null, { audioIndex: 1 }), null)
  assert.equal(chooseTracks(playing, opening, { audioIndex: 2 }), null)
})
