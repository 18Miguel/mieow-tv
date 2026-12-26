import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { episodeCaption } from '@/screens/details/episode-caption.ts'
import { mainLabel } from '@/screens/details/main-label.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import {
  episodeAfter,
  seasonsOf,
  videoToPlay
} from '@/shared/jellyfin/series.ts'
import { formatsFor } from '@/shared/language/formats.ts'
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

function answer(...items: object[][]): string[] {
  const calls: string[] = []
  globalThis.fetch = (async (url: string) => {
    calls.push(url)
    return new Response(JSON.stringify({ Items: items.shift() }))
  }) as typeof fetch
  return calls
}

const series = { Id: 'show', Name: 'Show', Type: 'Series' }
const specials = { Id: 's0', Name: 'Specials', IndexNumber: 0 }
const first = { Id: 's1', Name: 'Season 1', IndexNumber: 1 }
const second = { Id: 's2', Name: 'Season 2', IndexNumber: 2 }

test('every season comes with its own episodes in order, and specials last', async () => {
  const calls = answer(
    [specials, first, second],
    [
      { Id: 'pilot', Name: 'Pilot', SeasonId: 's0', IndexNumber: 1 },
      { Id: 'e1', Name: 'One', SeasonId: 's1', IndexNumber: 1 },
      { Id: 'f2', Name: 'Two', SeasonId: 's2', IndexNumber: 2 },
      { Id: 'f1', Name: 'One', SeasonId: 's2', IndexNumber: 1 }
    ]
  )
  const seasons = await seasonsOf(client, 'show')
  assert.deepEqual(
    seasons.map(({ season, episodes }) => [
      season.Id,
      ...episodes.map(({ Id }) => Id)
    ]),
    [
      ['s1', 'e1'],
      ['s2', 'f1', 'f2'],
      ['s0', 'pilot']
    ]
  )
  assert.deepEqual(calls, [
    'http://tv/Shows/show/Seasons?userId=u1',
    'http://tv/Shows/show/Episodes?userId=u1'
  ])
})

test('a season without episodes is left out', async () => {
  answer([first, second], [{ Id: 'f1', Name: 'One', SeasonId: 's2' }])
  assert.deepEqual(
    (await seasonsOf(client, 'show')).map(({ season }) => season.Id),
    ['s2']
  )
})

test('a series plays the next episode Jellyfin names', async () => {
  const calls = answer([{ Id: 'e4', Name: 'Four' }])
  assert.equal((await videoToPlay(client, series))?.Id, 'e4')
  assert.deepEqual(calls, [
    'http://tv/Shows/NextUp?userId=u1&seriesId=show&limit=1'
  ])
})

test('a series with nothing next plays its first episode on the server', async () => {
  answer(
    [],
    [specials, first],
    [
      {
        Id: 'pilot',
        Name: 'Pilot',
        SeasonId: 's0',
        LocationType: 'FileSystem'
      },
      { Id: 'e1', Name: 'One', SeasonId: 's1', LocationType: 'Virtual' },
      { Id: 'e2', Name: 'Two', SeasonId: 's1', LocationType: 'FileSystem' }
    ]
  )
  assert.equal((await videoToPlay(client, series))?.Id, 'e2')
})

test('a series without any episode on the server has nothing to play', async () => {
  answer([], [first], [])
  assert.equal(await videoToPlay(client, series), null)
})

const show = [
  [specials, first, second],
  [
    { Id: 'pilot', Name: 'Pilot', SeasonId: 's0', IndexNumber: 1 },
    { Id: 'extra', Name: 'Extra', SeasonId: 's0', IndexNumber: 2 },
    { Id: 'e1', Name: 'One', SeasonId: 's1', IndexNumber: 1 },
    { Id: 'e2', Name: 'Two', SeasonId: 's1', IndexNumber: 2 },
    {
      Id: 'f1',
      Name: 'One',
      SeasonId: 's2',
      IndexNumber: 1,
      LocationType: 'Virtual'
    },
    { Id: 'f2', Name: 'Two', SeasonId: 's2', IndexNumber: 2 }
  ]
]

const idAfter = async (Id: string) => {
  answer(...show)
  return (await episodeAfter(client, { Id, SeriesId: 'show' }))?.Id ?? null
}

test('an episode is followed by the next one of its season', async () => {
  assert.equal(await idAfter('e1'), 'e2')
})

test('the end of a season leads to the next season, past an episode the server does not have', async () => {
  assert.equal(await idAfter('e2'), 'f2')
})

test('nothing follows the last episode of a series, not even its specials', async () => {
  assert.equal(await idAfter('f2'), null)
})

test('a special is followed only by another special', async () => {
  assert.equal(await idAfter('pilot'), 'extra')
  assert.equal(await idAfter('extra'), null)
})

test('nothing follows a film, and the server is not asked', async () => {
  const calls = answer()
  assert.equal(await episodeAfter(client, { Id: 'f' }), null)
  assert.deepEqual(calls, [])
})

test('a film plays itself without asking the server', async () => {
  const calls = answer()
  const film = { Id: 'f', Name: 'Film', Type: 'Movie' }
  assert.equal(await videoToPlay(client, film), film)
  assert.deepEqual(calls, [])
})

test('the main button names the episode it plays', () => {
  const episode = { ParentIndexNumber: 2, IndexNumber: 4 }
  const halfway = { UserData: { PlaybackPositionTicks: 9_000_000_000 } }
  const english = STRINGS['en-GB']
  assert.equal(mainLabel({ ...episode, ...halfway }, english), 'Resume S2 E4')
  assert.equal(mainLabel(episode, english), 'Watch S2 E4')
  assert.equal(mainLabel(episode, STRINGS['pt-PT']), 'Ver T2 E4')
  assert.equal(mainLabel(halfway, english), 'Resume')
  assert.equal(mainLabel({}, english), 'Watch')
})

const christmas = new Date(2026, 11, 25)
const captionOf = (episode: object) =>
  episodeCaption(
    episode,
    { strings: STRINGS['en-GB'], formats: formatsFor('en-GB') },
    christmas
  ).replace(/\s/g, ' ')

test('an episode shows its length, and a missing one says why', () => {
  assert.equal(captionOf({ RunTimeTicks: 27_000_000_000 }), '45 mins')
  assert.equal(captionOf({}), '')
  const missing = { LocationType: 'Virtual', RunTimeTicks: 27_000_000_000 }
  assert.equal(captionOf(missing), 'Not in the library')
  assert.equal(
    captionOf({ ...missing, PremiereDate: '2026-12-01T00:00:00.0000000Z' }),
    'Not in the library'
  )
  assert.equal(
    captionOf({ ...missing, PremiereDate: '2027-01-12T00:00:00.0000000Z' }),
    'Airs on 12 January 2027'
  )
})

test('the latest series are those with the newest episodes', async () => {
  const calls = answer([series])
  assert.deepEqual(await client.latestSeries(), [series])
  const query = new URL(calls[0]!).searchParams
  assert.equal(query.get('includeItemTypes'), 'Series')
  assert.equal(query.get('sortBy'), 'DateLastContentAdded')
})
