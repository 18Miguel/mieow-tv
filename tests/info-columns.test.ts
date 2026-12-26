import assert from 'node:assert/strict'
import { test } from 'node:test'

import { formatsFor } from '@/language/formats.ts'
import { STRINGS } from '@/language/strings.ts'
import { type InfoFacts, infoColumns } from '@/player/info-columns.ts'

const nothingKnown: InfoFacts = {
  plan: null,
  sent: null,
  seconds: 0,
  duration: null,
  bufferedTo: null
}
const directPlay: NonNullable<InfoFacts['plan']> = {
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
const converted: NonNullable<InfoFacts['plan']> = {
  ...directPlay,
  method: 'Transcode',
  conversionReasons: ['AudioCodecNotSupported', 'SomethingNew']
}

function shown(
  facts: Partial<InfoFacts>,
  language: 'en-GB' | 'pt-PT' = 'en-GB'
) {
  const columns = infoColumns(
    { ...nothingKnown, ...facts },
    STRINGS[language],
    formatsFor(language)
  )
  return Object.fromEntries(
    columns
      .flat()
      .map(({ title, rows }) => [
        title,
        Object.fromEntries(rows.map(({ label, value }) => [label, value]))
      ])
  )
}

test('the file and its picture are described', () => {
  const { File, Video } = shown({ plan: directPlay })
  assert.deepEqual(File, {
    Container: 'MKV',
    Size: '24.4 GB',
    Bitrate: '25.4 Mbps'
  })
  assert.deepEqual(Video, {
    Codec: 'HEVC, Main 10',
    Resolution: '3840 × 1600',
    'Frame rate': '23.976 fps',
    'Bit depth': '10 bits',
    HDR: 'Dolby Vision, HDR10',
    Bitrate: '24 Mbps'
  })
})

test('only the audio and subtitles being played are described', () => {
  const { Audio, Subtitles } = shown({ plan: directPlay })
  assert.deepEqual(Audio, {
    Codec: 'EAC3',
    Channels: '5.1',
    'Sample rate': '48 kHz',
    Bitrate: '640 kbps',
    Language: 'eng'
  })
  assert.deepEqual(Subtitles, { Codec: 'SUBRIP', Language: 'por' })
  assert.ok(
    !('Subtitles' in shown({ plan: { ...directPlay, subtitle: null } }))
  )
})

test('channels are counted when the server does not name their layout', () => {
  const audio = [{ Index: 2, Type: 'Audio', Channels: 2 }]
  assert.deepEqual(shown({ plan: { ...directPlay, audio } })['Audio'], {
    Channels: '2'
  })
})

test('a file played as it is has a position and nothing about converting', () => {
  const facts = shown({
    plan: directPlay,
    seconds: 725,
    duration: 6720,
    bufferedTo: 900
  })
  assert.deepEqual(facts['Playback'], {
    Method: 'Played as it is',
    Position: '12:05 / 1:52:00',
    'Buffered to': '15:00'
  })
  assert.ok(!('Sent to the TV' in facts))
})

test('a converted video says why and what is being sent', () => {
  const facts = shown({
    plan: converted,
    sent: {
      VideoCodec: 'hevc',
      AudioCodec: 'aac',
      Width: 1920,
      Height: 800,
      Bitrate: 8_000_000
    }
  })
  assert.deepEqual(facts['Playback'], {
    Method: 'Converted by the server',
    Reasons: 'The audio codec is not supported\nSomethingNew',
    Position: '0:00'
  })
  assert.deepEqual(facts['Sent to the TV'], {
    Resolution: '1920 × 800',
    'Video codec': 'HEVC',
    'Audio codec': 'AAC',
    Bitrate: '8 Mbps'
  })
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
    Playback: { Method: 'Played as it is', Position: '0:00' }
  })
  assert.deepEqual(shown({}), { Playback: { Position: '0:00' } })
})

test('a buffer behind the position is not a buffer', () => {
  const { Playback } = shown({ seconds: 100, bufferedTo: 72 })
  assert.deepEqual(Playback, { Position: '1:40' })
})

test('the panel follows the language', () => {
  const facts = shown({ plan: directPlay }, 'pt-PT')
  assert.equal(facts['Ficheiro']?.['Tamanho'], '24,4 GB')
  assert.equal(facts['Reprodução']?.['Método'], 'Reproduzido tal como está')
})
