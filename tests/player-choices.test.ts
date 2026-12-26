import assert from 'node:assert/strict'
import { test } from 'node:test'

import { AUDIO_TRACKS } from '@/screens/player/controls-layout.ts'
import { offerToShow } from '@/screens/player/offer.ts'
import { playerChoices } from '@/screens/player/player-choices.ts'
import type { Quality } from '@/shared/jellyfin/quality.ts'
import type { MediaStream } from '@/shared/jellyfin/types.ts'
import { formatsFor } from '@/shared/language/formats.ts'
import { STRINGS } from '@/shared/language/strings.ts'

const english = { Index: 1, Type: 'Audio', DisplayTitle: 'English' }
const japanese = { Index: 2, Type: 'Audio', DisplayTitle: 'Japanese' }
const portuguese = { Index: 3, Type: 'Subtitle', DisplayTitle: 'Portuguese' }

const plan = {
  audio: [english, japanese],
  audioIndex: 2,
  subtitles: [portuguese],
  subtitle: portuguese,
  pictureSize: { width: 1920, height: 1080 },
  file: { container: 'mkv', bytes: undefined, bitrate: undefined },
  quality: null
}

function choicesFor(playing: typeof plan | null) {
  const chosen: unknown[] = []
  const choices = playerChoices(
    playing,
    {
      chooseAudio: (index: number) => chosen.push({ audio: index }),
      chooseSubtitle: (subtitle: MediaStream | null) =>
        chosen.push({ subtitle: subtitle?.DisplayTitle ?? null }),
      chooseQuality: (quality: Quality | null) =>
        chosen.push({ lines: quality?.height ?? null })
    },
    STRINGS['en-GB'],
    formatsFor('en-GB')
  )
  return { choices, chosen }
}

test('each menu lists its choices and marks what is playing', () => {
  const { [AUDIO_TRACKS]: audio, subtitles, quality } = choicesFor(plan).choices
  assert.deepEqual(
    audio.options.map(({ label }) => label),
    ['English', 'Japanese']
  )
  assert.equal(audio.current, '2')
  assert.deepEqual(
    subtitles.options.map(({ label }) => label),
    ['Off', 'Portuguese']
  )
  assert.equal(subtitles.current, '3')
  assert.equal(quality.options.length, 3)
  assert.equal(quality.current, 'original')
})

test('choosing in a menu changes that track or quality', () => {
  const { choices, chosen } = choicesFor(plan)
  choices[AUDIO_TRACKS].onChoose('1')
  choices.subtitles.onChoose('3')
  choices.subtitles.onChoose('off')
  choices.quality.onChoose('720p')
  choices.quality.onChoose('original')
  assert.deepEqual(chosen, [
    { audio: 1 },
    { subtitle: 'Portuguese' },
    { subtitle: null },
    { lines: 720 },
    { lines: null }
  ])
})

test('before the video is known, no audio track is marked and subtitles are off', () => {
  const { [AUDIO_TRACKS]: audio, subtitles, quality } = choicesFor(null).choices
  assert.deepEqual(audio.options, [])
  assert.equal(audio.current, null)
  assert.equal(subtitles.current, 'off')
  assert.equal(quality.current, 'original')
})

const press = () => undefined
const skipIntro = { label: 'Skip intro', press }
const nextEpisode = { label: 'Next episode', press }

test('the next episode is offered before skipping a segment', () => {
  const offers = { skip: skipIntro, nextEpisode, showsSimilar: false }
  assert.equal(offerToShow(offers), nextEpisode)
  assert.equal(offerToShow({ ...offers, nextEpisode: null }), skipIntro)
})

test('nothing is offered over the similar titles at the end', () => {
  assert.equal(
    offerToShow({ skip: skipIntro, nextEpisode, showsSimilar: true }),
    null
  )
})
