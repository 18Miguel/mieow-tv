import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'

import { formatsFor } from '@/shared/language/formats.ts'

const load = createRequire(import.meta.url)

const INTL_OF_TV = [
  'intl-pluralrules/polyfill-force.js',
  'intl-pluralrules/locale-data/en.js',
  'intl-pluralrules/locale-data/pt-PT.js',
  'intl-numberformat/polyfill-force.js',
  'intl-numberformat/locale-data/en-GB.js',
  'intl-numberformat/locale-data/pt-PT.js'
]

function useIntlOfTv() {
  Reflect.deleteProperty(Intl, 'Locale')
  for (const part of INTL_OF_TV) load(`@formatjs/${part}`)
}

const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ')

test('lengths, numbers and sizes work with the Intl the TV has', () => {
  useIntlOfTv()
  const english = formatsFor('en-GB')
  const portuguese = formatsFor('pt-PT')
  assert.equal(withPlainSpaces(english.duration(6720)), '1 hr 52 mins')
  assert.equal(withPlainSpaces(portuguese.duration(6720)), '1 h 52 min')
  assert.equal(english.number(12345.6), '12,345.6')
  assert.equal(english.rating(7), '7.0')
  assert.equal(english.fileSize(24_360_000_000), '24.4 GB')
  assert.equal(english.bitrate(640_000), '640 kbps')
})
