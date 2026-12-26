import assert from 'node:assert/strict'
import { test } from 'node:test'

import { messageTime } from '@/shared/ui/message-time.ts'

test('a longer message stays longer', () => {
  assert.equal(messageTime('a'.repeat(50)), 5000)
  assert.equal(messageTime('a'.repeat(100)), 8000)
})

test('a very short message still stays three seconds', () => {
  assert.equal(messageTime('Off'), 3000)
})

test('a very long message leaves after twelve seconds', () => {
  assert.equal(messageTime('a'.repeat(1000)), 12_000)
})
