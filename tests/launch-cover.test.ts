import assert from 'node:assert/strict'
import { test } from 'node:test'

import { coverStays } from '@/launch/cover-stays.ts'

const loading = {
  areFontsSettled: true,
  isSignedIn: true,
  isHomeLoaded: false,
  shownMs: 0
}

test('the brand logo stays while Home loads', () => {
  assert.equal(coverStays(loading), true)
  assert.equal(coverStays({ ...loading, shownMs: 2999 }), true)
})

test('a signed-out viewer goes straight to sign-in', () => {
  assert.equal(coverStays({ ...loading, isSignedIn: false }), false)
})

test('the brand logo leaves as soon as Home has its rows, or knows they failed', () => {
  assert.equal(
    coverStays({ ...loading, isHomeLoaded: true, shownMs: 400 }),
    false
  )
})

test('a slow server gets 3 seconds before Home shows', () => {
  assert.equal(coverStays({ ...loading, shownMs: 3000 }), false)
})

test('the brand logo never leaves before the fonts have settled', () => {
  const withoutFonts = { ...loading, areFontsSettled: false }
  assert.equal(coverStays({ ...withoutFonts, isSignedIn: false }), true)
  assert.equal(coverStays({ ...withoutFonts, isHomeLoaded: true }), true)
  assert.equal(coverStays({ ...withoutFonts, shownMs: 5000 }), true)
})

test('fonts that settle after 3 seconds let the brand logo leave at once', () => {
  assert.equal(coverStays({ ...loading, shownMs: 5000 }), false)
})
