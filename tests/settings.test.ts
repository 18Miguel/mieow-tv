import assert from 'node:assert/strict'
import { test } from 'node:test'

import { settingGroups, settingRows } from '@/screens/settings/setting-rows.ts'
import { STRINGS } from '@/shared/language/strings.ts'
import {
  DEFAULT_SETTINGS,
  type Settings,
  languageIn,
  settingsFrom
} from '@/shared/settings/settings.ts'

const english = STRINGS['en-GB']

const row = (name: string, settings: Settings = DEFAULT_SETTINGS) =>
  settingRows(settings, english).find((each) => each.name === name)!

const labels = (name: string) => row(name).options.map(({ label }) => label)

test('the app follows the TV until the viewer chooses a language', () => {
  assert.equal(languageIn(DEFAULT_SETTINGS, 'pt-PT'), 'pt-PT')
  const chosen = row('language').choose('en-GB')
  assert.equal(languageIn(chosen, 'pt-PT'), 'en-GB')
  assert.equal(
    languageIn(row('language', chosen).choose('tv'), 'pt-PT'),
    'pt-PT'
  )
})

test('each language is offered in its own name', () => {
  assert.deepEqual(labels('language'), [
    'TV’s language',
    'English (GB)',
    'Português (Portugal)'
  ])
})

test('the font is Inter until the viewer chooses MiEOW Reading', () => {
  assert.deepEqual(labels('font'), ['Inter', 'MiEOW Reading'])
  assert.equal(row('font').current, 'inter')
  assert.equal(row('font').choose('opendyslexic').font, 'opendyslexic')
})

test('subtitles come in three sizes', () => {
  assert.deepEqual(labels('subtitle-size'), ['Small', 'Medium', 'Large'])
  assert.equal(row('subtitle-size').choose('large').subtitleSize, 'large')
})

test('the app draws subtitles until the viewer chooses the TV', () => {
  assert.deepEqual(labels('subtitles-drawn-by'), ['MiEOW TV', 'The TV'])
  assert.equal(row('subtitles-drawn-by').current, 'app')
  const chosen = row('subtitles-drawn-by').choose('tv')
  assert.equal(chosen.subtitlesDrawnBy, 'tv')
})

test('the default quality has the names the player uses', () => {
  assert.deepEqual(labels('default-quality'), [
    'Original',
    '4K',
    '1080p',
    '720p',
    '480p'
  ])
  assert.equal(row('default-quality').current, 'original')
  const chosen = row('default-quality').choose('720p')
  assert.equal(row('default-quality', chosen).current, '720p')
})

test('playing the next episode by itself can be turned off and on', () => {
  assert.equal(row('plays-next').current, 'on')
  const off = row('plays-next').choose('off')
  assert.equal(off.playsNext, false)
  assert.equal(row('plays-next', off).choose('on').playsNext, true)
})

test('pressing OK on automatic play switches it, and other settings open their choices', () => {
  assert.equal(row('plays-next').switched?.playsNext, false)
  const off = row('plays-next').choose('off')
  assert.equal(row('plays-next', off).switched?.playsNext, true)
  for (const name of [
    'language',
    'font',
    'subtitle-size',
    'subtitles-drawn-by',
    'default-quality'
  ])
    assert.equal(row(name).switched, null)
})

test('each row shows the choice in use', () => {
  const chosen = row('subtitle-size').choose('large')
  assert.deepEqual(
    settingRows(chosen, english).map(({ value }) => value),
    ['TV’s language', 'Inter', 'Large', 'MiEOW TV', 'Original', 'On']
  )
})

test('settings are listed as the look of the app, then playback', () => {
  assert.deepEqual(
    settingGroups(DEFAULT_SETTINGS, english).map(({ label, rows }) => [
      label,
      rows.map(({ name }) => name)
    ]),
    [
      ['General', ['language', 'font']],
      [
        'Playback',
        ['subtitle-size', 'subtitles-drawn-by', 'default-quality', 'plays-next']
      ]
    ]
  )
})

test('choosing one setting leaves the others as they were', () => {
  const chosen = row('subtitle-size').choose('small')
  assert.deepEqual(row('plays-next', chosen).choose('off'), {
    ...DEFAULT_SETTINGS,
    subtitleSize: 'small',
    playsNext: false
  })
})

test('saved choices come back after a restart', () => {
  const chosen: Settings = {
    language: 'pt-PT',
    font: 'opendyslexic',
    subtitleSize: 'large',
    subtitlesDrawnBy: 'tv',
    defaultQuality: '1080p',
    playsNext: false
  }
  assert.deepEqual(settingsFrom(JSON.parse(JSON.stringify(chosen))), chosen)
})

test('an update that adds a setting keeps the choices already made', () => {
  assert.deepEqual(settingsFrom({ language: 'pt-PT' }), {
    ...DEFAULT_SETTINGS,
    language: 'pt-PT'
  })
})

test('a saved choice the app no longer knows goes back to the default', () => {
  assert.deepEqual(
    settingsFrom({
      language: 'fr-FR',
      font: 'comic-sans',
      subtitleSize: 'huge',
      subtitlesDrawnBy: 'radio',
      defaultQuality: '360p',
      playsNext: 'yes'
    }),
    DEFAULT_SETTINGS
  )
  assert.deepEqual(settingsFrom(null), DEFAULT_SETTINGS)
})
