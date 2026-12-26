import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  audioOptions,
  subtitleOptions
} from '@/screens/player/track-options.ts'

const strings = { off: 'Off', track: (index: number) => `Track ${index}` }

test('tracks are named by the server, then by language, then by number', () => {
  assert.deepEqual(
    audioOptions(
      [
        {
          Index: 1,
          DisplayTitle: 'English - Dolby Digital - 5.1',
          Language: 'eng'
        },
        { Index: 2, Language: 'por' },
        { Index: 3 }
      ],
      strings
    ),
    [
      { key: '1', label: 'English - Dolby Digital - 5.1' },
      { key: '2', label: 'por' },
      { key: '3', label: 'Track 3' }
    ]
  )
})

test('subtitles can always be turned off, as the first choice', () => {
  assert.deepEqual(subtitleOptions([], strings), [{ key: 'off', label: 'Off' }])
  assert.deepEqual(
    subtitleOptions([{ Index: 4, DisplayTitle: 'Português' }], strings),
    [
      { key: 'off', label: 'Off' },
      { key: '4', label: 'Português' }
    ]
  )
})
