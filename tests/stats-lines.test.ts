import assert from 'node:assert/strict'
import { test } from 'node:test'

import { formatsFor } from '@/language/formats.ts'
import { STRINGS } from '@/language/strings.ts'
import { type StatsFacts, statsLines } from '@/player/stats-lines.ts'

const nothingKnown: StatsFacts = {
  plan: null,
  sent: null,
  seconds: 0,
  duration: null,
  bufferedTo: null
}
const directPlay: NonNullable<StatsFacts['plan']> = {
  method: 'DirectPlay',
  file: { container: 'mkv', bytes: 24_360_000_000, bitrate: 25_430_000 },
  video: {
    Index: 0,
    Type: 'Video',
    Codec: 'hevc',
    Profile: 'Main 10',
    Width: 3840,
    Height: 1600,
    ReferenceFrameRate: 23.976025,
    BitDepth: 10,
    VideoRangeType: 'DOVIWithHDR10',
    BitRate: 24_000_000
  },
  audio: [
    { Index: 1, Type: 'Audio', Codec: 'aac', Language: 'por' },
    {
      Index: 2,
      Type: 'Audio',
      Codec: 'eac3',
      ChannelLayout: '5.1',
      Channels: 6,
      SampleRate: 48_000,
      BitRate: 640_000,
      Language: 'eng'
    }
  ],
  audioIndex: 2,
  subtitle: { Index: 3, Type: 'Subtitle', Codec: 'subrip', Language: 'por' },
  conversionReasons: []
}
const converted: NonNullable<StatsFacts['plan']> = {
  ...directPlay,
  method: 'Transcode',
  conversionReasons: ['AudioCodecNotSupported', 'SomethingNew']
}

function shown(
  facts: Partial<StatsFacts>,
  language: 'en-GB' | 'pt-PT' = 'en-GB'
) {
  const lines = statsLines(
    { ...nothingKnown, ...facts },
    STRINGS[language],
    formatsFor(language)
  )
  return Object.fromEntries(lines.map(({ label, value }) => [label, value]))
}

test('the file and its picture take one line each', () => {
  const { File, Video } = shown({ plan: directPlay })
  assert.equal(File, 'MKV · 24.4 GB · 25.4 Mbps')
  assert.equal(
    Video,
    'HEVC Main 10 · 3840 × 1600 · 23.976 fps · 10 bits · Dolby Vision, HDR10 · 24 Mbps'
  )
})

test('only the audio and subtitles being played are described', () => {
  const { Audio, Subtitles } = shown({ plan: directPlay })
  assert.equal(Audio, 'EAC3 · 5.1 · 48 kHz · 640 kbps · eng')
  assert.equal(Subtitles, 'SUBRIP · por')
  assert.ok(
    !('Subtitles' in shown({ plan: { ...directPlay, subtitle: null } }))
  )
})

test('channels are counted when the server does not name their layout', () => {
  const audio = [{ Index: 2, Type: 'Audio', Channels: 2, BitDepth: 24 }]
  assert.equal(
    shown({ plan: { ...directPlay, audio } })['Audio'],
    '2 channels · 24 bits'
  )
})

test('a file played as it is has a position and nothing about converting', () => {
  const facts = shown({
    plan: directPlay,
    seconds: 725,
    duration: 6720,
    bufferedTo: 900
  })
  assert.equal(facts['Playback'], 'Played as it is')
  assert.equal(facts['Position'], '12:05 / 1:52:00 · buffered to 15:00')
  assert.ok(!('Reasons' in facts))
  assert.ok(!('Sent to the TV' in facts))
})

test('a converted video says why, what is being sent and how the work is going', () => {
  const facts = shown({
    plan: converted,
    sent: {
      VideoCodec: 'hevc',
      AudioCodec: 'ac3',
      AudioChannels: 6,
      Width: 1920,
      Height: 800,
      Bitrate: 8_000_000,
      CompletionPercentage: 75.94,
      Framerate: 32,
      HardwareAccelerationType: 'qsv'
    }
  })
  assert.equal(facts['Playback'], 'Converted by the server')
  assert.equal(
    facts['Reasons'],
    'The audio codec is not supported · SomethingNew'
  )
  assert.equal(
    facts['Sent to the TV'],
    '1920 × 800 · HEVC · AC3 · 6 channels · 8 Mbps'
  )
  assert.equal(facts['Converting'], '75.9% done · 32 fps · QSV')
})

test('converting without the graphics chip does not name one', () => {
  const sent = { Framerate: 32, HardwareAccelerationType: 'none' }
  assert.equal(shown({ plan: converted, sent })['Converting'], '32 fps')
})

test('a value nobody gives is left out', () => {
  const bare = {
    ...directPlay,
    file: { container: undefined, bytes: undefined, bitrate: 0 },
    video: { Index: 0, Type: 'Video', VideoRangeType: 'Unknown' },
    audio: [],
    subtitle: null
  }
  assert.deepEqual(shown({ plan: bare }), {
    Playback: 'Played as it is',
    Position: '0:00'
  })
  assert.deepEqual(shown({}), { Position: '0:00' })
})

test('a buffer behind the position is not a buffer', () => {
  assert.equal(shown({ seconds: 100, bufferedTo: 72 })['Position'], '1:40')
})

test('the stats follow the language', () => {
  const facts = shown({ plan: directPlay }, 'pt-PT')
  assert.equal(facts['Ficheiro'], 'MKV · 24,4 GB · 25,4 Mbps')
  assert.equal(facts['Reprodução'], 'Reproduzido tal como está')
})
