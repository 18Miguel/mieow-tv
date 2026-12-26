import assert from 'node:assert/strict'
import { test } from 'node:test'

import { offersSimilarAtEnd } from '@/screens/player/similar-at-end.ts'

const similar = [{ Id: 'arrival' }]

test('a film that ends offers its similar titles', () => {
  assert.equal(offersSimilarAtEnd({ Type: 'Movie' }, similar), true)
})

test('a film with nothing similar has nothing to offer at its end', () => {
  assert.equal(offersSimilarAtEnd({ Type: 'Movie' }, []), false)
})

test('an episode leaves its end to the next episode', () => {
  assert.equal(offersSimilarAtEnd({ Type: 'Episode' }, similar), false)
})
