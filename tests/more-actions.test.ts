import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  episodeActions,
  moreActions,
  needsMenu
} from '@/screens/details/more-actions.ts'
import {
  versionName,
  versionOptions
} from '@/screens/details/version-options.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { planPlayback } from '@/shared/jellyfin/playback.ts'
import { canResume, fromBeginning } from '@/shared/jellyfin/progress.ts'
import { STRINGS } from '@/shared/language/strings.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const client = new JellyfinClient('http://tv', 'dev1', {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
})

interface Call {
  readonly request: string
  readonly body: Record<string, unknown>
}

function answer(body: unknown): Call[] {
  const calls: Call[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({
      request: `${init.method} ${url}`,
      body: init.body ? JSON.parse(init.body as string) : {}
    })
    return new Response(JSON.stringify(body))
  }) as typeof fetch
  return calls
}

const halfway = {
  Id: 'i',
  Name: 'Film',
  UserData: { PlaybackPositionTicks: 9_000_000_000, IsFavorite: true }
}
const cinema = { Id: 'v1', Name: 'Cinema' }
const extended = { Id: 'v2', Name: 'Extended' }

test('a title with nothing to resume, no trailer and one version can only be marked', () => {
  assert.deepEqual(moreActions({ MediaSources: [cinema] }, {}), ['watched'])
  assert.deepEqual(moreActions({ LocalTrailerCount: 0 }, null), ['watched'])
})

test('the menu offers everything the title has', () => {
  assert.deepEqual(
    moreActions(
      { LocalTrailerCount: 1, MediaSources: [cinema, extended] },
      halfway
    ),
    ['beginning', 'watched', 'trailer', 'version']
  )
})

test('a held episode can be marked, and played from the beginning when it is partly watched', () => {
  assert.deepEqual(episodeActions({}), ['watched'])
  assert.deepEqual(episodeActions(halfway), ['watched', 'beginning'])
})

test('a single action needs no menu', () => {
  assert.equal(needsMenu(moreActions({}, {})), false)
  assert.equal(needsMenu(moreActions({}, halfway)), true)
  assert.equal(needsMenu(moreActions({ LocalTrailerCount: 1 }, {})), true)
})

test('playing from the beginning forgets the saved position and nothing else', () => {
  const video = fromBeginning(halfway)
  assert.equal(canResume(video), false)
  assert.equal(video.Id, 'i')
  assert.equal(video.UserData?.IsFavorite, true)
})

test('watched and unwatched are saved in Jellyfin', async () => {
  const calls = answer({})
  await client.setWatched('i', true)
  await client.setWatched('i', false)
  assert.deepEqual(
    calls.map(({ request }) => request),
    [
      'POST http://tv/UserPlayedItems/i?userId=u1',
      'DELETE http://tv/UserPlayedItems/i?userId=u1'
    ]
  )
})

test('the trailers are the ones on the server', async () => {
  const calls = answer([{ Id: 't', Name: 'Trailer' }])
  const [trailer] = await client.localTrailers('i')
  assert.equal(trailer?.Id, 't')
  assert.equal(
    calls[0]?.request,
    'GET http://tv/Items/i/LocalTrailers?userId=u1'
  )
})

test('a chosen version plays with the tracks and length of its own', async () => {
  const calls = answer({
    MediaSources: [
      {
        Id: 'v2',
        SupportsDirectPlay: true,
        RunTimeTicks: 72_000_000_000,
        DefaultAudioStreamIndex: 2,
        DefaultSubtitleStreamIndex: 3,
        MediaStreams: [
          { Index: 1, Type: 'Audio' },
          { Index: 2, Type: 'Audio' },
          { Index: 3, Type: 'Subtitle', IsTextSubtitleStream: true }
        ]
      }
    ]
  })
  const plan = await planPlayback(client, 'i', { sourceId: 'v2' })
  assert.equal(plan.sourceId, 'v2')
  assert.equal(new URL(plan.url).searchParams.get('mediaSourceId'), 'v2')
  assert.equal(plan.audioIndex, 2)
  assert.equal(plan.subtitle?.Index, 3)
  assert.equal(plan.duration, 7200)
  assert.equal(calls[0]?.body['MediaSourceId'], 'v2')
  assert.ok(!('AudioStreamIndex' in calls[0]!.body))
  assert.ok(!('SubtitleStreamIndex' in calls[0]!.body))
})

test('versions go by their name, or by their place without one', () => {
  const versions = [cinema, { Id: 'v3' }]
  assert.deepEqual(versionOptions(versions, STRINGS['en-GB']), [
    { key: 'v1', label: 'Cinema' },
    { key: 'v3', label: 'Version 2' }
  ])
  assert.equal(versionName(versions, 'v1', STRINGS['en-GB']), 'Cinema')
  assert.equal(versionName(versions, undefined, STRINGS['en-GB']), null)
})
