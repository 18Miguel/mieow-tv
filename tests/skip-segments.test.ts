import assert from 'node:assert/strict'
import { test } from 'node:test'

import { segmentToSkip, skipTarget } from '@/screens/player/skip-segments.ts'
import type { Segment } from '@/shared/jellyfin/segments.ts'

const recap: Segment = { kind: 'recap', start: 0, end: 30 }
const intro: Segment = { kind: 'intro', start: 30, end: 90 }
const adverts: Segment = { kind: 'adverts', start: 600, end: 630 }
const moreAdverts: Segment = { kind: 'adverts', start: 1200, end: 1230 }
const credits: Segment = { kind: 'credits', start: 2400, end: 2500 }

const episode = {
  duration: 2700,
  isFilm: false,
  hasNext: false,
  skipped: null
}
const film = { ...episode, isFilm: true }

test('a segment can be skipped from its start until its end', () => {
  const at = (seconds: number) =>
    segmentToSkip([intro], { ...episode, seconds })
  assert.equal(at(29.9), null)
  assert.equal(at(30), intro)
  assert.equal(at(89.9), intro)
  assert.equal(at(90), null)
})

test('a recap gives way to the intro that follows it', () => {
  const at = (seconds: number) =>
    segmentToSkip([recap, intro], { ...episode, seconds })
  assert.equal(at(29.9), recap)
  assert.equal(at(30), intro)
})

test('each of several advert breaks can be skipped', () => {
  const breaks = [adverts, moreAdverts]
  const at = (seconds: number) => segmentToSkip(breaks, { ...episode, seconds })
  assert.equal(at(610), adverts)
  assert.equal(at(900), null)
  assert.equal(at(1210), moreAdverts)
})

test('adverts inside another segment are offered first, then the rest of it', () => {
  const longIntro: Segment = { kind: 'intro', start: 590, end: 700 }
  const at = (seconds: number) =>
    segmentToSkip([longIntro, adverts], { ...episode, seconds })
  assert.equal(at(595), longIntro)
  assert.equal(at(610), adverts)
  assert.equal(at(650), longIntro)
})

test('the credits of a film can be skipped only when something follows them', () => {
  const at = (duration: number | null) =>
    segmentToSkip([credits], { ...film, duration, seconds: 2450 })
  assert.equal(at(2700), credits)
  assert.equal(at(2503), credits)
  assert.equal(at(2502), null)
  assert.equal(at(2500), null)
  assert.equal(at(null), null)
})

test('the credits that end the last episode can be skipped', () => {
  assert.equal(
    segmentToSkip([credits], { ...episode, duration: 2500, seconds: 2450 }),
    credits
  )
})

test('the credits of an episode with another one after it can be skipped only when something follows them', () => {
  const at = (duration: number) =>
    segmentToSkip([credits], {
      ...episode,
      hasNext: true,
      duration,
      seconds: 2450
    })
  assert.equal(at(2700), credits)
  assert.equal(at(2502), null)
})

test('a skip that lands before the end of the segment does not offer it again', () => {
  const at = (seconds: number) =>
    segmentToSkip([intro], { ...episode, skipped: intro, seconds })
  assert.equal(at(70), null)
  assert.equal(at(89), null)
})

test('a skip that lands early already offers the segment that comes next', () => {
  assert.equal(
    segmentToSkip([recap, intro], { ...episode, skipped: recap, seconds: 25 }),
    intro
  )
})

test('a skip goes to the end of the segment, and never past the end of the video', () => {
  assert.equal(skipTarget(intro, 2700), 90)
  assert.equal(skipTarget(credits, 2499), 2499)
  assert.equal(skipTarget(intro, null), 90)
})

test('a video without segments has nothing to skip', () => {
  assert.equal(segmentToSkip([], { ...episode, seconds: 40 }), null)
})
