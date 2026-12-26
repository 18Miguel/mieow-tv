import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { castOf } from '@/shared/jellyfin/cast.ts'
import { JellyfinClient, normalizeServer } from '@/shared/jellyfin/client.ts'
import {
  changeReopensStream,
  planPlayback
} from '@/shared/jellyfin/playback.ts'
import { QUALITIES, type Quality } from '@/shared/jellyfin/quality.ts'
import { parseCues, textAt } from '@/shared/jellyfin/subtitles.ts'
import { formatTime } from '@/shared/jellyfin/time.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

interface Call {
  url: string
  headers: Record<string, string>
  body: Record<string, unknown> | undefined
}

function answer(...bodies: unknown[]): Call[] {
  const calls: Call[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({
      url,
      headers: init.headers as Record<string, string>,
      body: init.body ? JSON.parse(init.body as string) : undefined
    })
    return new Response(JSON.stringify(bodies.shift()), { status: 200 })
  }) as typeof fetch
  return calls
}

const session = {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
}
const client = new JellyfinClient('http://tv', 'dev1', session)
const streams = [
  { Index: 0, Type: 'Video' },
  { Index: 1, Type: 'Audio', Codec: 'eac3' },
  { Index: 2, Type: 'Audio', Codec: 'aac' },
  { Index: 3, Type: 'Subtitle', IsTextSubtitleStream: true }
]

test('a server address needs no scheme or trailing slash', () => {
  assert.equal(
    normalizeServer(' 192.168.1.10:8096/ '),
    'http://192.168.1.10:8096'
  )
  assert.equal(
    normalizeServer('https://tv.test/jelly/'),
    'https://tv.test/jelly'
  )
})

test('Quick Connect waits until the code is approved', async () => {
  const guest = new JellyfinClient('http://tv', 'dev1')
  answer({ Authenticated: false })
  assert.equal(await guest.finishQuickConnect('s'), null)
  const calls = answer(
    { Authenticated: true },
    { AccessToken: 't', User: { Id: 'u', Name: 'N' } }
  )
  assert.deepEqual(await guest.finishQuickConnect('s'), {
    server: 'http://tv',
    token: 't',
    userId: 'u',
    userName: 'N'
  })
  assert.deepEqual(calls[1]?.body, { Secret: 's' })
  assert.ok(!calls[0]?.headers['Authorization']?.includes('Token='))
})

const [, , portuguese, text] = streams
const picture = { Index: 4, Type: 'Subtitle', IsTextSubtitleStream: false }
const source = {
  Id: 'm',
  SupportsDirectPlay: true,
  MediaStreams: [...streams, picture]
}
const converted = {
  ...source,
  SupportsDirectPlay: false,
  TranscodingUrl: '/videos/i/master.m3u8?x=1'
}

test('playback starts with the tracks the server picked from the Jellyfin settings', async () => {
  const calls = answer({
    MediaSources: [
      { ...source, DefaultAudioStreamIndex: 2, DefaultSubtitleStreamIndex: 3 }
    ]
  })
  const plan = await planPlayback(client, 'i')
  assert.equal(plan.audioIndex, portuguese?.Index)
  assert.equal(plan.audioTrackPosition, 1)
  assert.deepEqual(plan.subtitle, text)
  assert.ok(!('SubtitleStreamIndex' in calls[0]!.body!))
  assert.ok(!('AudioStreamIndex' in calls[0]!.body!))
})

test('playback starts without subtitles when the server picks none', async () => {
  answer({ MediaSources: [{ ...source, DefaultSubtitleStreamIndex: -1 }] })
  assert.equal((await planPlayback(client, 'i')).subtitle, null)
  answer({ MediaSources: [source] })
  assert.equal((await planPlayback(client, 'i')).subtitle, null)
})

test('picture subtitles the server picked start already converted', async () => {
  answer({ MediaSources: [{ ...converted, DefaultSubtitleStreamIndex: 4 }] })
  const plan = await planPlayback(client, 'i')
  assert.equal(plan.method, 'Transcode')
  assert.deepEqual(plan.subtitle, picture)
})

test('direct play carries the token in the address and picks the track by position', async () => {
  const calls = answer({ PlaySessionId: 'p', MediaSources: [source] })
  const plan = await planPlayback(client, 'i', {
    sourceId: 'm',
    audioIndex: 2,
    subtitle: text!,
    quality: null
  })
  const url = new URL(plan.url)
  assert.equal(plan.method, 'DirectPlay')
  assert.equal(url.pathname, '/Videos/i/stream')
  assert.equal(url.searchParams.get('ApiKey'), 'tok')
  assert.equal(url.searchParams.get('static'), 'true')
  assert.equal(plan.audioTrackPosition, 1)
  assert.deepEqual(plan.subtitle, text)
  assert.equal(calls[0]?.body?.['SubtitleStreamIndex'], -1)
})

test('chosen tracks name their media source, or the server ignores them', async () => {
  const calls = answer({ MediaSources: [source] })
  await planPlayback(client, 'i', {
    sourceId: 'm',
    audioIndex: 2,
    subtitle: null,
    quality: null
  })
  assert.equal(calls[0]?.body?.['MediaSourceId'], 'm')
  assert.equal(calls[0]?.body?.['AudioStreamIndex'], 2)
})

test('picture subtitles make the server convert', async () => {
  const calls = answer({
    MediaSources: [{ ...converted, SupportsDirectPlay: true }]
  })
  const plan = await planPlayback(client, 'i', {
    sourceId: 'm',
    audioIndex: 1,
    subtitle: picture,
    quality: null
  })
  assert.equal(plan.method, 'Transcode')
  assert.equal(plan.url, 'http://tv/videos/i/master.m3u8?x=1')
  assert.equal(plan.audioTrackPosition, null)
  assert.equal(calls[0]?.body?.['EnableDirectPlay'], false)
  assert.equal(calls[0]?.body?.['SubtitleStreamIndex'], 4)
})

test('only picture subtitles make a change reopen the stream', () => {
  assert.equal(changeReopensStream(null, text!), false)
  assert.equal(changeReopensStream(text!, null), false)
  assert.equal(changeReopensStream(text!, picture), true)
  assert.equal(changeReopensStream(picture, null), true)
})

test('the plan carries the size of the picture when the server knows it', async () => {
  const planFor = (video: object) => {
    answer({
      MediaSources: [
        { Id: 'm', SupportsDirectPlay: true, MediaStreams: [video] }
      ]
    })
    return planPlayback(client, 'i')
  }
  const known = await planFor({
    Index: 0,
    Type: 'Video',
    Width: 3840,
    Height: 1600
  })
  assert.deepEqual(known.pictureSize, { width: 3840, height: 1600 })
  const unknown = await planFor({ Index: 0, Type: 'Video' })
  assert.equal(unknown.pictureSize, null)
})

test('the plan carries what the server knows about the file', async () => {
  answer({
    MediaSources: [
      { ...source, Container: 'mkv', Size: 5_000, Bitrate: 800, Path: '/films' }
    ]
  })
  const known = await planPlayback(client, 'i')
  assert.deepEqual(known.file, { container: 'mkv', bytes: 5_000, bitrate: 800 })
  assert.deepEqual(known.video, streams[0])
  assert.deepEqual(known.conversionReasons, [])
  answer({ MediaSources: [{ Id: 'm', SupportsDirectPlay: true }] })
  const unknown = await planPlayback(client, 'i')
  assert.deepEqual(unknown.file, {
    container: undefined,
    bytes: undefined,
    bitrate: undefined
  })
  assert.equal(unknown.video, null)
})

const convertedBecause = (reasons: string) => ({
  ...converted,
  TranscodingUrl: `/videos/i/master.m3u8?ApiKey=tok${reasons}`
})

test('a converted video carries the reasons the server gave', async () => {
  const reasonsFor = async (reasons: string) => {
    answer({ MediaSources: [convertedBecause(reasons)] })
    return (await planPlayback(client, 'i')).conversionReasons
  }
  assert.deepEqual(
    await reasonsFor(
      '&TranscodeReasons=ContainerNotSupported,AudioCodecNotSupported'
    ),
    ['ContainerNotSupported', 'AudioCodecNotSupported']
  )
  assert.deepEqual(
    await reasonsFor('&TranscodeReasons=VideoCodecNotSupported&x=1'),
    ['VideoCodecNotSupported']
  )
  assert.deepEqual(await reasonsFor(''), [])
})

test('picture subtitles are a reason to convert even when the server names none', async () => {
  const reasonsFor = async (reasons: string) => {
    answer({ MediaSources: [convertedBecause(reasons)] })
    const choice = {
      sourceId: 'm',
      audioIndex: 1,
      subtitle: picture,
      quality: null
    }
    return (await planPlayback(client, 'i', choice)).conversionReasons
  }
  assert.deepEqual(await reasonsFor(''), ['SubtitleCodecNotSupported'])
  assert.deepEqual(
    await reasonsFor('&TranscodeReasons=SubtitleCodecNotSupported'),
    ['SubtitleCodecNotSupported']
  )
})

test('what is being sent comes from the session of this TV', async () => {
  const sent = { VideoCodec: 'hevc', Width: 1920, Height: 800, Bitrate: 8_000 }
  const calls = answer([{ Id: 's1' }, { Id: 's2', TranscodingInfo: sent }])
  assert.deepEqual(await client.transcoding(), sent)
  assert.equal(calls[0]?.url, 'http://tv/Sessions?deviceId=dev1')
  answer([{ Id: 's1', TranscodingInfo: null }])
  assert.equal(await client.transcoding(), null)
})

test('only Dolby Vision without a fallback is refused, whatever the codec', async () => {
  const calls = answer({
    MediaSources: [{ Id: 'm', SupportsDirectPlay: true }]
  })
  await planPlayback(client, 'i')
  const profile = calls[0]?.body?.['DeviceProfile'] as {
    CodecProfiles: unknown
  }
  assert.deepEqual(profile.CodecProfiles, [
    {
      Type: 'Video',
      Conditions: [
        {
          Condition: 'NotEquals',
          Property: 'VideoRangeType',
          Value: 'DOVI',
          IsRequired: false
        }
      ]
    }
  ])
})

test('each quality limits the size and the bitrate asked of the server', async () => {
  const limitsFor = async (quality: Quality | null) => {
    const calls = answer({ MediaSources: [converted] })
    const choice = { sourceId: 'm', audioIndex: 2, subtitle: picture, quality }
    const plan = await planPlayback(client, 'i', choice)
    assert.equal(plan.quality, quality)
    const body = calls[0]?.body
    assert.equal(body?.['AudioStreamIndex'], 2)
    assert.equal(body?.['SubtitleStreamIndex'], 4)
    const profile = body?.['DeviceProfile'] as {
      MaxStreamingBitrate: number
      CodecProfiles: {
        Conditions: { Condition: string; Property: string; Value: string }[]
      }[]
    }
    assert.equal(profile.MaxStreamingBitrate, body?.['MaxStreamingBitrate'])
    return [
      profile.MaxStreamingBitrate,
      ...profile.CodecProfiles.flatMap(({ Conditions }) => Conditions)
        .filter(({ Condition }) => Condition === 'LessThanEqual')
        .map(({ Property, Value }) => `${Property} ${Value}`)
    ]
  }
  const asked = []
  for (const quality of [null, ...QUALITIES])
    asked.push(await limitsFor(quality))
  assert.deepEqual(asked, [
    [120_000_000],
    [80_000_000, 'Width 3840', 'Height 2160'],
    [20_000_000, 'Width 1920', 'Height 1080'],
    [8_000_000, 'Width 1280', 'Height 720'],
    [3_000_000, 'Width 854', 'Height 480']
  ])
})

test('a file the server refuses to send as it is plays converted', async () => {
  answer({
    MediaSources: [
      {
        Id: 'm',
        SupportsDirectPlay: false,
        TranscodingUrl: '/videos/i/master.m3u8'
      }
    ]
  })
  const plan = await planPlayback(client, 'i')
  assert.equal(plan.method, 'Transcode')
  assert.equal(plan.url, 'http://tv/videos/i/master.m3u8')
})

test('an unplayable item is an error', async () => {
  answer({ ErrorCode: 'NoCompatibleStream', MediaSources: [] })
  await assert.rejects(planPlayback(client, 'i'), /NoCompatibleStream/)
})

test('subtitles lose their markup and follow the clock', () => {
  const cues = parseCues({
    TrackEvents: [
      {
        StartPositionTicks: 10_000_000,
        EndPositionTicks: 30_000_000,
        Text: '{\\an8}<i>Olá</i>\\Nmundo'
      },
      {
        StartPositionTicks: 20_000_000,
        EndPositionTicks: 40_000_000,
        Text: 'two'
      },
      { StartPositionTicks: 0, EndPositionTicks: 10_000_000, Text: '{\\p1}' }
    ]
  })
  assert.equal(cues.length, 2)
  assert.equal(textAt(cues, 0.5), '')
  assert.equal(textAt(cues, 1), 'Olá\nmundo')
  assert.equal(textAt(cues, 2.5), 'Olá\nmundo\ntwo')
  assert.equal(textAt(cues, 4), '')
})

test('times are short under an hour', () => {
  assert.equal(formatTime(65), '1:05')
  assert.equal(formatTime(3725.9), '1:02:05')
})

test('a title without a backdrop has no backdrop address', () => {
  const film = { Id: 'i', BackdropImageTags: ['t1', 't2'] }
  assert.equal(
    client.backdropUrl(film, 180),
    'http://tv/Items/i/Images/Backdrop/0?fillHeight=180&quality=90&tag=t1'
  )
  assert.equal(
    client.backdropUrl({ ...film, BackdropImageTags: [] }, 180),
    null
  )
  assert.equal(client.backdropUrl({ Id: 'i' }, 180), null)
})

test('the server says its version', async () => {
  const calls = answer({ Version: '10.11.5', LocalAddress: 'http://secret' })
  assert.equal(await client.serverVersion(), '10.11.5')
  assert.equal(calls[0]?.url, 'http://tv/System/Info/Public')
})

test('the cast is the first actors, with a picture when there is one', () => {
  const People = [
    { Id: 'd', Name: 'A Director', Type: 'Director' },
    { Id: 'a', Name: 'One', Role: 'Hero', Type: 'Actor', PrimaryImageTag: 't' },
    { Id: 'b', Name: 'Two', Type: 'GuestStar' },
    { Id: 'c', Name: 'Three', Type: 'Actor' }
  ]
  assert.deepEqual(
    castOf(client, { People }, { limit: 2, pictureHeight: 64 }),
    [
      {
        id: 'a',
        name: 'One',
        role: 'Hero',
        pictureUrl:
          'http://tv/Items/a/Images/Primary?fillHeight=64&quality=90&tag=t'
      },
      { id: 'b', name: 'Two', role: null, pictureUrl: null }
    ]
  )
  assert.deepEqual(castOf(client, {}, { limit: 2, pictureHeight: 64 }), [])
})

test('films like this one come with the unwatched ones first', async () => {
  const calls = answer({
    Items: [
      { Id: 'seen', Name: 'Seen', UserData: { Played: true } },
      { Id: 'new', Name: 'New', UserData: { Played: false } },
      { Id: 'unknown', Name: 'Unknown' }
    ]
  })
  const films = await client.similarTitles('i1', 20)
  assert.deepEqual(
    films.map(({ Id }) => Id),
    ['new', 'unknown', 'seen']
  )
  assert.equal(calls[0]?.url, 'http://tv/Items/i1/Similar?userId=u1&limit=20')
})

test('a title with nothing like it has no similar titles', async () => {
  answer({})
  assert.deepEqual(await client.similarTitles('i1', 20), [])
})

test('landscape art is the one with the title on it, or else the backdrop', () => {
  const film = {
    Id: 'i',
    ImageTags: { Primary: 'p', Thumb: 'th' },
    BackdropImageTags: ['b']
  }
  assert.equal(
    client.landscapeUrl(film, 225),
    'http://tv/Items/i/Images/Thumb?fillHeight=225&quality=90&tag=th'
  )
  assert.equal(
    client.landscapeUrl({ ...film, ImageTags: { Primary: 'p' } }, 225),
    'http://tv/Items/i/Images/Backdrop/0?fillHeight=225&quality=90&tag=b'
  )
  assert.equal(
    client.landscapeUrl({ Id: 'i', ImageTags: { Primary: 'p' } }, 225),
    null
  )
})

test('signing out ends the session on the server once progress is saved', async () => {
  const calls = answer({}, {})
  const signedIn = new JellyfinClient('http://tv', 'dev1', session)
  const saving = signedIn.report('stop', {})
  await signedIn.signOut()
  await saving
  assert.deepEqual(
    calls.map(({ url }) => url),
    ['http://tv/Sessions/Playing/Stopped', 'http://tv/Sessions/Logout']
  )
  assert.match(calls[1]!.headers['Authorization']!, /Token="tok"/)
})

test('the viewer has the profile picture set on the server, if any', async () => {
  const calls = answer({ PrimaryImageTag: 'a b' }, {})
  assert.equal(
    await client.profilePictureUrl(),
    'http://tv/UserImage?userId=u1&tag=a+b'
  )
  assert.equal(calls[0]?.url, 'http://tv/Users/Me')
  assert.equal(await client.profilePictureUrl(), null)
})
