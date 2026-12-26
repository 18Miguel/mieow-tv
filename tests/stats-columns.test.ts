import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  type StatsFacts,
  statsColumns
} from '@/screens/player/stats-columns.ts'
import { formatsFor } from '@/shared/language/formats.ts'
import { STRINGS } from '@/shared/language/strings.ts'

const nothingKnown: StatsFacts = {
  plan: null,
  sent: null,
  seconds: 0,
  duration: null,
  bufferedTo: null,
  decoded: null,
  environment: {
    tv: undefined,
    tizen: undefined,
    canvas: { width: 1920, height: 1080 },
    server: null,
    app: '0.1.0'
  }
}
const directPlay: NonNullable<StatsFacts['plan']> = {
  method: 'DirectPlay',
  file: { container: 'mkv', bytes: 24_360_000_000, bitrate: 25_430_000 },
  video: {
    Index: 0,
    Type: 'Video',
    Codec: 'hevc',
    Profile: 'Main 10',
    Level: 153,
    AspectRatio: '2.40:1',
    PixelFormat: 'yuv420p10le',
    ColorPrimaries: 'bt2020',
    ColorTransfer: 'smpte2084',
    ColorSpace: 'bt2020nc',
    RefFrames: 4,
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
  subtitle: {
    Index: 3,
    Type: 'Subtitle',
    Codec: 'subrip',
    Language: 'por',
    IsTextSubtitleStream: true
  },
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
  const columns = statsColumns(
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
    Codec: 'HEVC Main 10',
    Level: '5.1',
    Resolution: '3840 × 1600',
    'Aspect ratio': '2.40:1',
    'Frame rate': '23.976 fps',
    'Dynamic range': 'Dolby Vision, HDR10',
    'Bit depth': '10 bits',
    'Pixel format': 'yuv420p10le',
    Colour: 'bt2020 · smpte2084 · bt2020nc',
    'Reference frames': '4',
    Bitrate: '24 Mbps'
  })
})

test('a video level reads as its standard writes it', () => {
  const levelOf = (Codec: string, Level: number) =>
    shown({
      plan: { ...directPlay, video: { Index: 0, Type: 'Video', Codec, Level } }
    })['Video']?.['Level']
  assert.equal(levelOf('hevc', 120), '4')
  assert.equal(levelOf('h264', 41), '4.1')
  assert.equal(levelOf('av1', 13), '13')
  assert.equal(levelOf('hevc', -99), undefined)
})

test('a colour named the same three times is named once', () => {
  const video = {
    Index: 0,
    Type: 'Video',
    ColorPrimaries: 'bt709',
    ColorTransfer: 'bt709',
    ColorSpace: 'bt709'
  }
  const { Video } = shown({ plan: { ...directPlay, video } })
  assert.deepEqual(Video, { Colour: 'bt709' })
})

test('only the audio and subtitles being played are described', () => {
  const { Audio, Subtitles } = shown({ plan: directPlay })
  assert.deepEqual(Audio, {
    Track: '2 of 2',
    Codec: 'EAC3',
    Channels: '5.1',
    'Sample rate': '48 kHz',
    Bitrate: '640 kbps',
    Language: 'eng'
  })
  assert.deepEqual(Subtitles, {
    Codec: 'SUBRIP',
    Language: 'por',
    'Drawn by': 'The app'
  })
  assert.ok(
    !('Subtitles' in shown({ plan: { ...directPlay, subtitle: null } }))
  )
})

test('picture subtitles are drawn by the server', () => {
  const subtitle = { Index: 3, Type: 'Subtitle', IsTextSubtitleStream: false }
  assert.deepEqual(shown({ plan: { ...converted, subtitle } })['Subtitles'], {
    'Drawn by': 'The server'
  })
})

test('channels are counted when the server does not name their layout', () => {
  const audio = [{ Index: 2, Type: 'Audio', Channels: 2, BitDepth: 24 }]
  assert.deepEqual(shown({ plan: { ...directPlay, audio } })['Audio'], {
    Track: '1 of 1',
    Channels: '2',
    'Bit depth': '24 bits'
  })
})

test('a file played as it is has nothing about converting', () => {
  const facts = shown({
    plan: directPlay,
    seconds: 725,
    duration: 6720,
    bufferedTo: 900,
    decoded: {
      size: { width: 3840, height: 1600 },
      codec: 'hevc',
      frameRate: 23.976
    }
  })
  assert.deepEqual(facts['Playback'], {
    Method: 'Played as it is',
    Protocol: 'HTTP',
    Position: '12:05 / 1:52:00',
    Buffer: '2:55 ahead',
    Decoded: 'HEVC · 3840 × 1600 · 23.976 fps'
  })
  assert.ok(!('Sent to the TV' in facts))
})

test('a converted video says why, what is being sent and how the work is going', () => {
  const facts = shown({
    plan: converted,
    sent: {
      Container: 'mp4',
      VideoCodec: 'hevc',
      IsVideoDirect: true,
      AudioCodec: 'ac3',
      IsAudioDirect: false,
      AudioChannels: 6,
      Width: 1920,
      Height: 800,
      Bitrate: 8_000_000,
      CompletionPercentage: 75.94,
      Framerate: 32,
      HardwareAccelerationType: 'qsv'
    }
  })
  assert.deepEqual(facts['Playback'], {
    Method: 'Converted by the server',
    Reasons: 'The audio codec is not supported\nSomethingNew',
    Protocol: 'HLS',
    Position: '0:00'
  })
  assert.deepEqual(facts['Sent to the TV'], {
    Container: 'MP4',
    Resolution: '1920 × 800',
    'Video codec': 'HEVC (unchanged)',
    'Audio codec': 'AC3',
    Channels: '6',
    Bitrate: '8 Mbps',
    Progress: '75.9%',
    Speed: '32 fps',
    'Graphics chip': 'QSV'
  })
})

test('converting without the graphics chip does not name one', () => {
  const sent = { Framerate: 32, HardwareAccelerationType: 'none' }
  assert.deepEqual(shown({ plan: converted, sent })['Sent to the TV'], {
    Speed: '32 fps'
  })
})

test('the environment names the TV, the server and the app', () => {
  const environment = {
    tv: 'TQ48S93DAEXXC',
    tizen: '9.0',
    canvas: { width: 1920, height: 1080 },
    server: '10.11.5',
    app: '0.1.0'
  }
  assert.deepEqual(shown({ environment })['Environment'], {
    TV: 'TQ48S93DAEXXC',
    System: 'Tizen 9.0',
    Interface: '1920 × 1080',
    Server: 'Jellyfin 10.11.5',
    App: 'MiEOW TV 0.1.0'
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
  const environment = { Interface: '1920 × 1080', App: 'MiEOW TV 0.1.0' }
  assert.deepEqual(shown({ plan: bare }), {
    Playback: { Method: 'Played as it is', Protocol: 'HTTP', Position: '0:00' },
    Environment: environment
  })
  assert.deepEqual(shown({}), {
    Playback: { Position: '0:00' },
    Environment: environment
  })
})

test('a buffer behind the position is not a buffer', () => {
  const { Playback } = shown({ seconds: 100, bufferedTo: 72 })
  assert.deepEqual(Playback, { Position: '1:40' })
})

test('the stats follow the language', () => {
  const facts = shown({ plan: directPlay }, 'pt-PT')
  assert.equal(facts['Ficheiro']?.['Tamanho'], '24,4 GB')
  assert.equal(facts['Reprodução']?.['Método'], 'Reproduzido tal como está')
})
