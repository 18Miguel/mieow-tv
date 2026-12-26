import assert from 'node:assert/strict'
import { test } from 'node:test'

import { choiceText } from '@/screens/player/choice-text.ts'

const options = [
  { key: 'off', label: 'Off' },
  { key: '3', label: 'English - SRT' }
]

test('a chosen track is confirmed by its name', () => {
  assert.equal(
    choiceText('Subtitles', options, '3'),
    'Subtitles: English - SRT'
  )
})

test('turning subtitles off is confirmed too', () => {
  assert.equal(choiceText('Subtitles', options, 'off'), 'Subtitles: Off')
})
