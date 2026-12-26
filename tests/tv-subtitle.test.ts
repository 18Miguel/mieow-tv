import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  drawSubtitleOnTv,
  tvSubtitleTrack
} from '@/screens/player/tv-subtitle.ts'

const text = (Index: number) => ({
  Index,
  Type: 'Subtitle',
  IsTextSubtitleStream: true
})
const picture = (Index: number) => ({
  Index,
  Type: 'Subtitle',
  IsTextSubtitleStream: false
})
const besideTheFile = (Index: number) => ({ ...text(Index), IsExternal: true })

const onTv = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ id: `text-${index}` }))

const original = { method: 'DirectPlay' } as const

test('the TV draws the chosen text subtitles of an original file', () => {
  const subtitles = [text(2), text(3)]
  const plan = { ...original, subtitles, subtitle: text(3) }
  assert.deepEqual(tvSubtitleTrack(plan, onTv(2)), { id: 'text-1' })
})

test('subtitles kept beside the file are not counted among its tracks', () => {
  const subtitles = [besideTheFile(0), text(3), text(4)]
  const plan = { ...original, subtitles, subtitle: text(3) }
  assert.deepEqual(tvSubtitleTrack(plan, onTv(2)), { id: 'text-0' })
})

test('picture subtitles are skipped when the TV does not list them', () => {
  const subtitles = [picture(2), text(3), text(4)]
  const plan = { ...original, subtitles, subtitle: text(4) }
  assert.deepEqual(tvSubtitleTrack(plan, onTv(2)), { id: 'text-1' })
  assert.deepEqual(tvSubtitleTrack(plan, onTv(3)), { id: 'text-2' })
})

test('the app draws the subtitles when the TV lists other tracks than the file has', () => {
  const plan = {
    ...original,
    subtitles: [text(2), text(3), text(4)],
    subtitle: text(3)
  }
  assert.equal(tvSubtitleTrack(plan, onTv(2)), null)
  assert.equal(tvSubtitleTrack(plan, onTv(0)), null)
})

test('the app draws subtitles kept beside the file', () => {
  const plan = {
    ...original,
    subtitles: [besideTheFile(0), text(3)],
    subtitle: besideTheFile(0)
  }
  assert.equal(tvSubtitleTrack(plan, onTv(1)), null)
})

test('the app draws the subtitles of a converted stream', () => {
  const plan = {
    method: 'Transcode',
    subtitles: [text(2)],
    subtitle: text(2)
  } as const
  assert.equal(tvSubtitleTrack(plan, onTv(1)), null)
})

test('the TV draws nothing when subtitles are off', () => {
  const plan = { ...original, subtitles: [text(2)], subtitle: null }
  assert.equal(tvSubtitleTrack(plan, onTv(1)), null)
})

test('the TV stops drawing when the viewer picks subtitles it cannot draw', () => {
  const subtitles = [besideTheFile(0), text(3)]
  const player = {
    availableSubtitleTracks: onTv(1),
    subtitleTrack: null as { id: string } | null
  }
  drawSubtitleOnTv(player, { ...original, subtitles, subtitle: text(3) })
  assert.deepEqual(player.subtitleTrack, { id: 'text-0' })
  drawSubtitleOnTv(player, {
    ...original,
    subtitles,
    subtitle: besideTheFile(0)
  })
  assert.equal(player.subtitleTrack, null)
})
