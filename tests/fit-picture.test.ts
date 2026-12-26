import assert from 'node:assert/strict'
import { test } from 'node:test'

import { barsAround } from '@/screens/player/bars-around.ts'
import { fitPicture } from '@/shared/fit-picture.ts'

const screen = { width: 1920, height: 1080 }

test('a picture wider than the screen gets equal bars above and below', () => {
  assert.deepEqual(fitPicture({ width: 3840, height: 1600 }, screen), {
    left: 0,
    top: 140,
    width: 1920,
    height: 800
  })
})

test('a picture narrower than the screen gets equal bars at the sides', () => {
  assert.deepEqual(fitPicture({ width: 640, height: 480 }, screen), {
    left: 240,
    top: 0,
    width: 1440,
    height: 1080
  })
})

test('a 16:9 picture fills the screen', () => {
  assert.deepEqual(fitPicture({ width: 1280, height: 720 }, screen), {
    left: 0,
    top: 0,
    width: 1920,
    height: 1080
  })
})

test('bars above and below overlap the edges of a wide picture', () => {
  assert.deepEqual(
    barsAround({ left: 0, top: 140, width: 1920, height: 800 }, screen),
    [
      { left: 0, top: 0, width: 1920, height: 148 },
      { left: 0, top: 932, width: 1920, height: 148 }
    ]
  )
})

test('bars at the sides overlap the edges of a narrow picture', () => {
  assert.deepEqual(
    barsAround({ left: 240, top: 0, width: 1440, height: 1080 }, screen),
    [
      { left: 0, top: 0, width: 248, height: 1080 },
      { left: 1672, top: 0, width: 248, height: 1080 }
    ]
  )
})

test('a picture that fills the screen has no bars', () => {
  assert.deepEqual(
    barsAround({ left: 0, top: 0, width: 1920, height: 1080 }, screen),
    []
  )
})
