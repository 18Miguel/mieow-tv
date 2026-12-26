import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { canRequest } from '@/screens/discover/can-request.ts'
import { opensDetails } from '@/screens/discover/opens-details.ts'
import {
  ALL_SEASONS,
  SEND,
  chooseSeason,
  freeSeasons,
  seasonOptions
} from '@/screens/discover/season-choice.ts'
import { JellyfinClient, JellyfinError } from '@/shared/jellyfin/client.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { STRINGS } from '@/shared/language/strings.ts'
import { SeerrClient, SeerrRefusedError } from '@/shared/seerr/client.ts'
import { isSettled, titleOf } from '@/shared/seerr/seerr-title.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const strings = STRINGS['en-GB']
const seerr = new SeerrClient(
  new JellyfinClient('http://tv', 'dev1', {
    server: 'http://tv',
    token: 'tok',
    userId: 'u1',
    userName: 'Someone'
  })
)

interface Call {
  readonly method: string | undefined
  readonly path: string
  readonly body: unknown
}

function serve(answers: Readonly<Record<string, [number, object?]>>) {
  const calls: Call[] = []
  globalThis.fetch = (async (address: string, init: RequestInit) => {
    const path = new URL(address).pathname.replace('/Litefin/Seerr/', '')
    calls.push({
      method: init.method,
      path,
      body: init.body ? JSON.parse(init.body as string) : undefined
    })
    const [status, body] = answers[path] ?? [404]
    return new Response(body ? JSON.stringify(body) : '', { status })
  }) as typeof fetch
  return calls
}

const film = { id: 7, title: 'Film', runtime: 95, genres: [{ name: 'Drama' }] }
const season = (seasonNumber: number) => ({
  seasonNumber,
  name: `Season ${seasonNumber}`
})
const show = {
  id: 9,
  name: 'Show',
  seasons: [0, 1, 2, 3, 4, 5, 6].map(season)
}

test('a film is read with its length and genres', async () => {
  serve({ 'Movie/7': [200, film] })
  const details = await seerr.details({ kind: 'film', tmdbId: 7 })
  assert.equal(details.title.Id, 'film 7')
  assert.equal(details.minutes, 95)
  assert.deepEqual(details.genres, ['Drama'])
  assert.deepEqual(details.seasons, [])
})

test('each season says whether it is in the library or requested, and specials are left out', async () => {
  serve({
    'Tv/9': [
      200,
      {
        ...show,
        mediaInfo: {
          status: 4,
          seasons: [
            { seasonNumber: 1, status: 5 },
            { seasonNumber: 2, status: 1 },
            { seasonNumber: 6, status: 7 }
          ],
          requests: [
            { status: 1, seasons: [{ seasonNumber: 2 }] },
            { status: 2, seasons: [{ seasonNumber: 3 }] },
            { status: 3, seasons: [{ seasonNumber: 4 }] },
            { status: 5, seasons: [{ seasonNumber: 6 }] },
            { status: 1, is4k: true, seasons: [{ seasonNumber: 5 }] }
          ]
        }
      }
    ]
  })
  const { seasons } = await seerr.details({ kind: 'series', tmdbId: 9 })
  assert.deepEqual(
    seasons.map(({ number, status }) => [number, status]),
    [
      [1, 'available'],
      [2, 'requested'],
      [3, 'approved'],
      [4, null],
      [5, null],
      [6, null]
    ]
  )
})

const seasons = [
  { number: 1, name: 'Season 1', status: 'available' as const },
  { number: 2, name: 'Season 2', status: null },
  { number: 3, name: 'Season 3', status: 'requested' as const },
  { number: 4, name: 'Season 4', status: null }
]

test('a season in the library or requested is marked and cannot be chosen', () => {
  assert.deepEqual(freeSeasons(seasons), [2, 4])
  assert.deepEqual(chooseSeason([], '1', seasons), [])
  assert.deepEqual(chooseSeason([2], '3', seasons), [2])
  const options = seasonOptions(seasons, [], strings)
  const labelOf = (key: string) => options.find((option) => option.key === key)
  assert.deepEqual(labelOf('1'), {
    key: '1',
    label: 'Season 1 · Available',
    isOff: true
  })
  assert.deepEqual(labelOf('2'), { key: '2', label: 'Season 2', isOff: false })
})

test('a season is chosen and unchosen, one at a time or all at once', () => {
  assert.deepEqual(chooseSeason([], '4', seasons), [4])
  assert.deepEqual(chooseSeason([4], '2', seasons), [2, 4])
  assert.deepEqual(chooseSeason([2, 4], '2', seasons), [4])
  assert.deepEqual(chooseSeason([4], ALL_SEASONS, seasons), [2, 4])
  assert.deepEqual(chooseSeason([2, 4], ALL_SEASONS, seasons), [])
})

test('the request can be sent only once a season is chosen', () => {
  const sendWith = (chosen: number[]) =>
    seasonOptions(seasons, chosen, strings).find(({ key }) => key === SEND)
  assert.equal(sendWith([])?.isOff, true)
  assert.deepEqual(sendWith([2]), {
    key: SEND,
    label: 'Request 1 season',
    isOff: false
  })
  assert.equal(sendWith([2, 4])?.label, 'Request 2 seasons')
})

test('a title can be requested only with permission for its kind', () => {
  const aFilm = { title: titleOf('film', film), seasons: [] }
  const aShow = { title: titleOf('series', show), seasons }
  const ADMIN = 2
  const REQUEST = 32
  const REQUEST_FILMS = 262_144
  const REQUEST_SERIES = 524_288
  const VOTE = 64
  const allowed = (permissions: number) => [
    canRequest(permissions, aFilm),
    canRequest(permissions, aShow)
  ]
  assert.deepEqual(allowed(ADMIN), [true, true])
  assert.deepEqual(allowed(REQUEST), [true, true])
  assert.deepEqual(allowed(REQUEST_FILMS), [true, false])
  assert.deepEqual(allowed(REQUEST_SERIES), [false, true])
  assert.deepEqual(allowed(VOTE), [false, false])
})

test('nothing is left to request once a film is requested or every season is', () => {
  const requested = titleOf('film', { ...film, mediaInfo: { status: 2 } })
  assert.equal(canRequest(2, { title: requested, seasons: [] }), false)
  const title = titleOf('series', show)
  const taken = seasons.filter(({ status }) => status !== null)
  assert.equal(canRequest(2, { title, seasons: taken }), false)
})

test('a film and chosen seasons are requested as Seerr expects', async () => {
  const calls = serve({ Requests: [201, { id: 1 }] })
  await seerr.request({ kind: 'film', tmdbId: 7 }, [])
  await seerr.request({ kind: 'series', tmdbId: 9 }, [2, 4])
  assert.deepEqual(calls, [
    {
      method: 'POST',
      path: 'Requests',
      body: { MediaType: 'movie', MediaId: 7 }
    },
    {
      method: 'POST',
      path: 'Requests',
      body: { MediaType: 'tv', MediaId: 9, Seasons: [2, 4] }
    }
  ])
})

test('a refusal gives the reason Seerr gave, even when it answers 202', async () => {
  for (const [status, message] of [
    [403, 'Movie Quota exceeded.'],
    [409, 'Request for this media already exists.'],
    [202, 'No seasons available to request']
  ] as const) {
    serve({ Requests: [status, { message }] })
    await assert.rejects(
      seerr.request({ kind: 'film', tmdbId: 7 }, []),
      (error) => {
        assert.ok(error instanceof SeerrRefusedError)
        assert.ok(problemText(error, strings).includes(message))
        return true
      }
    )
  }
})

test('a refusal without a reason says what the server answered', async () => {
  serve({ Requests: [500] })
  await assert.rejects(
    seerr.request({ kind: 'film', tmdbId: 7 }, []),
    (error) => error instanceof JellyfinError && error.status === 500
  )
})

const own = (status: number, mediaType: string, tmdbId: number) => ({
  status,
  media: { mediaType, tmdbId }
})

test('the viewer’s own requests are listed once each, newest first, with their names', async () => {
  serve({
    Requests: [
      200,
      {
        results: [
          own(1, 'tv', 9),
          own(2, 'movie', 7),
          own(2, 'tv', 9),
          own(1, 'movie', 404)
        ]
      }
    ],
    'Tv/9': [200, { ...show, mediaInfo: { status: 2 } }],
    'Movie/7': [200, { ...film, mediaInfo: { status: 3 } }]
  })
  const titles = await seerr.ownRequests()
  assert.deepEqual(
    titles.map(({ name, status }) => [name, status]),
    [
      ['Show', 'requested'],
      ['Film', 'approved']
    ]
  )
})

test('a declined request says so, unless the title came in some other way', async () => {
  serve({
    Requests: [200, { results: [own(3, 'tv', 9), own(3, 'movie', 7)] }],
    'Tv/9': [200, { ...show, mediaInfo: { status: 1 } }],
    'Movie/7': [200, { ...film, mediaInfo: { status: 5 } }]
  })
  const titles = await seerr.ownRequests()
  assert.deepEqual(
    titles.map(({ status }) => status),
    ['declined', 'available']
  )
})

test('a declined title can be requested again', () => {
  const title = { ...titleOf('film', film), status: 'declined' as const }
  assert.equal(canRequest(32, { title, seasons: [] }), true)
})

test('a partly available series opens where its other seasons can be requested', () => {
  const withStatus = (status: number, jellyfinMediaId: string | null) =>
    titleOf('series', { ...show, mediaInfo: { status, jellyfinMediaId } })
  const REQUEST = 32
  const VOTE = 64
  assert.equal(opensDetails(withStatus(5, 'abc'), REQUEST)?.Id, 'abc')
  assert.equal(opensDetails(withStatus(4, 'abc'), REQUEST), null)
  assert.equal(opensDetails(withStatus(4, 'abc'), VOTE)?.Id, 'abc')
  assert.equal(opensDetails(withStatus(5, null), REQUEST), null)
  assert.equal(opensDetails(withStatus(2, null), REQUEST), null)
})

test('a request that failed in Seerr says so instead of staying approved', () => {
  const statusWith = (requests: object[], downloadStatus: object[] = []) =>
    titleOf('film', {
      ...film,
      mediaInfo: {
        status: 3,
        downloadStatus,
        requests: requests as { status: number }[]
      }
    }).status
  assert.equal(statusWith([{ status: 4 }]), 'failed')
  assert.equal(statusWith([{ status: 4 }, { status: 2 }]), 'approved')
  assert.equal(statusWith([{ status: 4 }], [{}]), 'downloading')
  assert.equal(statusWith([{ status: 4, is4k: true }]), 'approved')
})

test('a season whose request failed says so and stays blocked, as in Seerr', async () => {
  serve({
    'Tv/9': [
      200,
      {
        ...show,
        seasons: [season(1)],
        mediaInfo: {
          status: 3,
          seasons: [{ seasonNumber: 1, status: 3 }],
          requests: [{ status: 4, seasons: [{ seasonNumber: 1 }] }]
        }
      }
    ]
  })
  const { title, seasons: read } = await seerr.details({
    kind: 'series',
    tmdbId: 9
  })
  assert.equal(title.status, 'failed')
  assert.equal(read[0]?.status, 'failed')
  assert.deepEqual(freeSeasons(read), [])
})

test('a season without episodes yet is left out, because Seerr would drop it', async () => {
  serve({
    'Tv/9': [
      200,
      {
        ...show,
        seasons: [
          { ...season(1), episodeCount: 8 },
          { ...season(2), episodeCount: 0 }
        ]
      }
    ]
  })
  const { seasons: read } = await seerr.details({ kind: 'series', tmdbId: 9 })
  assert.deepEqual(
    read.map(({ number }) => number),
    [1]
  )
})

test('a title is worth reading again until it can be opened from the library', () => {
  const withMedia = (status: number, jellyfinMediaId: string | null) =>
    isSettled(
      titleOf('film', { ...film, mediaInfo: { status, jellyfinMediaId } })
    )
  assert.equal(isSettled(titleOf('film', film)), true)
  assert.equal(withMedia(2, null), false)
  assert.equal(withMedia(3, null), false)
  assert.equal(withMedia(5, null), false)
  assert.equal(withMedia(5, 'abc'), true)
})
