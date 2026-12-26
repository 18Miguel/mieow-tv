import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  discoverGroup,
  loadDiscoverRows,
  titleAt
} from '@/screens/discover/discover-rows.ts'
import { focusedIn, move } from '@/shared/focus/moves.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { STRINGS } from '@/shared/language/strings.ts'
import { SeerrClient } from '@/shared/seerr/client.ts'
import { openSeerr } from '@/shared/seerr/open-seerr.ts'
import { inLibrary, seerrTitle } from '@/shared/seerr/seerr-title.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const jellyfin = new JellyfinClient('http://tv', 'dev1', {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
})
const seerr = new SeerrClient(jellyfin)

interface Call {
  readonly url: URL
  readonly authorization: string | undefined
}

function serve(answers: Readonly<Record<string, object | number>>) {
  const calls: Call[] = []
  globalThis.fetch = (async (address: string, init: RequestInit) => {
    const url = new URL(address)
    calls.push({
      url,
      authorization: (init.headers as Record<string, string>)['Authorization']
    })
    const answer = answers[url.pathname.replace('/Litefin/Seerr/', '')] ?? 404
    return typeof answer === 'number'
      ? new Response('', { status: answer })
      : new Response(JSON.stringify(answer))
  }) as typeof fetch
  return calls
}

const film = {
  id: 7,
  mediaType: 'movie',
  title: 'Film',
  overview: 'About it',
  releaseDate: '2026-07-29',
  voteAverage: 8.4,
  backdropPath: '/b.jpg'
}
const show = {
  id: 7,
  mediaType: 'tv',
  name: 'Show',
  firstAirDate: '',
  voteAverage: 0,
  backdropPath: null
}

const good = { Status: { configured: true, available: true } }

test('Discover opens for a user Seerr knows, through the Jellyfin session', async () => {
  const calls = serve({ ...good, User: { permissions: 32 } })
  const access = await openSeerr(jellyfin)
  assert.equal(access?.permissions, 32)
  assert.deepEqual(
    calls.map(({ url }) => url.pathname),
    ['/Litefin/Seerr/Status', '/Litefin/Seerr/User']
  )
  for (const { authorization } of calls)
    assert.match(authorization ?? '', /Token="tok"/)
})

test('nothing hints at Discover without the plugin, Seerr, or a Seerr account', async () => {
  const user = { User: { permissions: 32 } }
  const refused: Readonly<Record<string, object | number>>[] = [
    { Status: 404 },
    { Status: { configured: false, available: false }, ...user },
    { Status: { configured: true, available: false }, ...user },
    { ...good, User: 403 },
    { ...good, User: { permissions: 0 } },
    { ...good, User: {} }
  ]
  for (const answers of refused) {
    serve(answers)
    assert.equal(await openSeerr(jellyfin), null)
  }
  globalThis.fetch = (() =>
    Promise.reject(new TypeError('no network'))) as typeof fetch
  assert.equal(await openSeerr(jellyfin), null)
})

test('a title says what Seerr knows, and leaves out what it does not', () => {
  assert.deepEqual(seerrTitle(film), {
    Id: 'film 7',
    kind: 'film',
    tmdbId: 7,
    name: 'Film',
    overview: 'About it',
    year: 2026,
    rating: 8.4,
    backdropPath: '/b.jpg',
    status: null,
    libraryId: null
  })
  assert.deepEqual(seerrTitle(show), {
    Id: 'series 7',
    kind: 'series',
    tmdbId: 7,
    name: 'Show',
    overview: null,
    year: null,
    rating: null,
    backdropPath: null,
    status: null,
    libraryId: null
  })
})

test('people and collections are not titles', () => {
  assert.equal(seerrTitle({ id: 1, mediaType: 'person', name: 'P' }), null)
  assert.equal(seerrTitle({ id: 1, mediaType: 'collection', title: 'C' }), null)
})

test('a title is marked with how far its request has come', () => {
  const statusOf = (status: number, downloadStatus: object[] = []) =>
    seerrTitle({ ...film, mediaInfo: { status, downloadStatus } })?.status
  assert.equal(statusOf(1), null)
  assert.equal(statusOf(2), 'requested')
  assert.equal(statusOf(3), 'approved')
  assert.equal(statusOf(3, [{}]), 'downloading')
  assert.equal(statusOf(4), 'partly-available')
  assert.equal(statusOf(5), 'available')
  assert.equal(statusOf(6), null)
  assert.equal(statusOf(7), null)
})

test('a title in the library opens as the Jellyfin title it is', () => {
  const owned = { status: 5, jellyfinMediaId: 'abc' }
  assert.deepEqual(inLibrary(seerrTitle({ ...film, mediaInfo: owned })!), {
    Id: 'abc',
    Name: 'Film',
    Type: 'Movie'
  })
  assert.deepEqual(inLibrary(seerrTitle({ ...show, mediaInfo: owned })!), {
    Id: 'abc',
    Name: 'Show',
    Type: 'Series'
  })
  const requested = { status: 2, jellyfinMediaId: null }
  assert.equal(inLibrary(seerrTitle({ ...film, mediaInfo: requested })!), null)
  const removed = { status: 7, jellyfinMediaId: 'abc' }
  assert.equal(inLibrary(seerrTitle({ ...film, mediaInfo: removed })!), null)
})

test('pictures come from the server, without the session', () => {
  assert.equal(
    seerr.pictureUrl('/b.jpg', 'w1280'),
    'http://tv/Litefin/Seerr/Image/t/p/w1280/b.jpg'
  )
  assert.equal(seerr.pictureUrl(null, 'w300'), null)
})

const rowsOf = (results: object[]) => ({
  Requests: { results: [] },
  'Discover/Trending': { results },
  'Discover/Movies': { results },
  'Discover/Tv': { results },
  'Discover/Movies/Upcoming': { results },
  'Discover/Tv/Upcoming': { results }
})

test('Discover reads what is trending, popular and upcoming, in the language set in Seerr', async () => {
  const calls = serve(rowsOf([film]))
  const { titles, errors } = await loadDiscoverRows(seerr)
  assert.deepEqual(errors, [])
  for (const row of [
    'trending',
    'popular-films',
    'popular-series',
    'upcoming-films',
    'upcoming-series'
  ] as const)
    assert.deepEqual(
      titles[row]?.map(({ Id }) => Id),
      ['film 7']
    )
  for (const { url } of calls)
    assert.equal(url.searchParams.get('ignoreAppLanguage'), 'true')
})

test('a title Seerr lists twice in a row is shown once', async () => {
  serve(rowsOf([film, show, film]))
  const { titles } = await loadDiscoverRows(seerr)
  assert.deepEqual(
    titles.trending?.map(({ Id }) => Id),
    ['film 7', 'series 7']
  )
})

test('one failed row does not stop the others', async () => {
  serve({ ...rowsOf([film]), 'Discover/Tv': 502 })
  const { titles, errors } = await loadDiscoverRows(seerr)
  assert.equal(titles.trending?.length, 1)
  assert.equal(titles['popular-series'], undefined)
  assert.equal(errors.length, 1)
})

test('Discover opens on its first title, and Down skips empty rows', () => {
  const titles = {
    trending: [],
    'your-requests': [],
    'popular-films': [seerrTitle(film)!],
    'popular-series': [seerrTitle(show)!],
    'upcoming-films': [],
    'upcoming-series': []
  }
  const group = discoverGroup(titles)
  const first = focusedIn(group, {})
  assert.equal(titleAt(titles, first)?.Id, 'film 7')
  const below = focusedIn(group, move(group, {}, 'down'))
  assert.equal(titleAt(titles, below)?.Id, 'series 7')
})

test('every status has a name in both languages', () => {
  for (const { requestStatuses } of Object.values(STRINGS))
    assert.ok(Object.values(requestStatuses).every((name) => name.length > 0))
})
