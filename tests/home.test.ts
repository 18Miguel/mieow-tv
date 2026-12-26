import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  detailsGroup,
  placesAtEpisode
} from '@/screens/details/details-rows.ts'
import { cardText } from '@/screens/home/card-text.ts'
import {
  type HomeCards,
  homeGroup,
  loadHomeRows,
  shownRows
} from '@/screens/home/home-rows.ts'
import { focusedIn, move } from '@/shared/focus/moves.ts'
import {
  SCREEN_LAYER,
  openScreen,
  placesIn,
  startAt
} from '@/shared/focus/screen-stack.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { seriesOf } from '@/shared/jellyfin/series.ts'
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

const film = { Id: 'f1', Name: 'Film', Type: 'Movie' }
const show = { Id: 'show', Name: 'Show', Type: 'Series' }
const episode = {
  Id: 'e4',
  Name: 'Four',
  Type: 'Episode',
  SeriesId: 'show',
  SeriesName: 'Show',
  SeasonId: 's2',
  ParentIndexNumber: 2,
  IndexNumber: 4,
  ParentBackdropItemId: 'show',
  ParentBackdropImageTags: ['b'],
  ParentLogoItemId: 'show',
  ParentLogoImageTag: 'l'
}
const next = { ...episode, Id: 'e5', Name: 'Five', IndexNumber: 5 }

type Route = 'resume' | 'next' | 'films' | 'series'

function routeOf({ pathname, searchParams }: URL): Route {
  if (pathname === '/UserItems/Resume') return 'resume'
  if (pathname === '/Shows/NextUp') return 'next'
  return searchParams.get('includeItemTypes') === 'Movie' ? 'films' : 'series'
}

function serve(rows: Partial<Record<Route, object[] | number>>) {
  const calls = new Map<Route, URL>()
  globalThis.fetch = (async (address: string) => {
    const url = new URL(address)
    const route = routeOf(url)
    calls.set(route, url)
    const answer = rows[route] ?? []
    return typeof answer === 'number'
      ? new Response('{}', { status: answer })
      : new Response(JSON.stringify({ Items: answer }))
  }) as typeof fetch
  return calls
}

const idsIn = (cards: Partial<HomeCards>) =>
  Object.fromEntries(
    Object.entries(cards).map(([row, shown]) => [
      row,
      shown.map(({ video }) => video.Id)
    ])
  )

test('Home reads what was left halfway, what is next and what is new', async () => {
  const calls = serve({
    resume: [film],
    next: [episode],
    films: [film],
    series: [show]
  })
  const { cards, errors } = await loadHomeRows(client)
  assert.deepEqual(idsIn(cards), {
    'continue-watching': ['f1'],
    'next-up': ['e4'],
    'latest-films': ['f1'],
    'latest-series': ['show']
  })
  assert.deepEqual(errors, [])
  assert.equal(calls.get('resume')?.searchParams.get('mediaTypes'), 'Video')
  assert.equal(calls.get('next')?.searchParams.get('enableResumable'), 'false')
  for (const url of calls.values()) {
    assert.equal(url.searchParams.get('userId'), 'u1')
    assert.equal(url.searchParams.get('fields'), 'Overview,Genres')
  }
})

test('one failed row does not stop the others', async () => {
  serve({ resume: 500, next: [episode], films: [film], series: [show] })
  const { cards, errors } = await loadHomeRows(client)
  assert.deepEqual(idsIn(cards), {
    'next-up': ['e4'],
    'latest-films': ['f1'],
    'latest-series': ['show']
  })
  assert.equal(errors.length, 1)
})

const rowsFrom = async (rows: Parameters<typeof serve>[0]) => {
  serve(rows)
  const { cards } = await loadHomeRows(client)
  return cards as HomeCards
}

test('an empty row is not shown', async () => {
  const cards = await rowsFrom({ next: [episode], series: [show] })
  assert.deepEqual(shownRows(cards), ['next-up', 'latest-series'])
})

test('focus follows a series to its next episode when the rows refresh', async () => {
  const other = { ...film, Id: 'f2' }
  const before = homeGroup(await rowsFrom({ next: [film, episode, other] }))
  const onShow = move(before, {}, 'right')
  assert.equal(focusedIn(before, onShow)?.index, 1)
  const after = homeGroup(await rowsFrom({ next: [next, film, other] }))
  assert.equal(focusedIn(after, onShow)?.index, 0)
})

test('two episodes of one series left halfway can each be focused', async () => {
  const group = homeGroup(await rowsFrom({ resume: [episode, next] }))
  const onSecond = move(group, {}, 'right')
  assert.equal(focusedIn(group, onSecond)?.index, 1)
  assert.equal(focusedIn(group, move(group, onSecond, 'left'))?.index, 0)
})

test('focus stays on an episode when another of its series is left halfway too', async () => {
  const before = homeGroup(await rowsFrom({ resume: [episode, film, next] }))
  const onNext = move(before, move(before, {}, 'right'), 'right')
  assert.equal(focusedIn(before, onNext)?.index, 2)
  const after = homeGroup(await rowsFrom({ resume: [next, episode, film] }))
  assert.equal(focusedIn(after, onNext)?.index, 0)
})

test('an episode shows the backdrop and logo of its series', () => {
  assert.equal(
    client.backdropUrl({ ...episode, BackdropImageTags: [] }, 1080),
    'http://tv/Items/show/Images/Backdrop/0?fillHeight=1080&quality=90&tag=b'
  )
  assert.equal(
    client.logoUrl({ ...episode, ImageTags: { Primary: 'p' } }, 140),
    'http://tv/Items/show/Images/Logo?fillHeight=140&quality=90&tag=l'
  )
})

test('the series of an episode opens with the same pictures', () => {
  const series = seriesOf(episode)!
  assert.equal(series.Id, 'show')
  assert.equal(series.Name, 'Show')
  assert.equal(series.Type, 'Series')
  assert.equal(
    client.backdropUrl(series, 1080),
    'http://tv/Items/show/Images/Backdrop/0?fillHeight=1080&quality=90&tag=b'
  )
  assert.equal(
    client.logoUrl(series, 140),
    'http://tv/Items/show/Images/Logo?fillHeight=140&quality=90&tag=l'
  )
  assert.equal(seriesOf(film), null)
})

test('Details of a series opens on the episode it was opened from', () => {
  const season = (Id: string, ...episodes: string[]) => ({
    season: { Id, Name: Id },
    episodes: episodes.map((id) => ({ Id: id, Name: id }))
  })
  const group = detailsGroup(
    {
      seasons: [season('s1', 'e1', 'e2'), season('s2', 'e3', 'e4', 'e5')],
      cast: [],
      similar: []
    },
    { canPlay: true, startsAt: { Id: 'e1', SeasonId: 's1' } }
  )
  const opened = openScreen(startAt('home'), 'show', placesAtEpisode(episode))
  assert.deepEqual(focusedIn(group, placesIn(opened, SCREEN_LAYER)), {
    group: 's2',
    item: 'e4',
    index: 1
  })
})

const wording = {
  strings: STRINGS['en-GB'],
  formats: formatsFor('en-GB')
}
const textOf = (video: Parameters<typeof cardText>[0]) => {
  const { name, caption } = cardText(video, wording)
  return [name, caption.replace(/\s/g, ' ')]
}

test('a card names the series and the episode, or the film and what is left of it', () => {
  assert.deepEqual(textOf(episode), ['Show', 'S2 E4 · Four'])
  assert.deepEqual(textOf({ ...film, ProductionYear: 2021 }), ['Film', '2021'])
  assert.deepEqual(
    textOf({
      ...film,
      ProductionYear: 2021,
      RunTimeTicks: 60_000_000_000,
      UserData: { PlaybackPositionTicks: 15_000_000_000 }
    }),
    ['Film', '1 hr 15 mins left']
  )
  assert.deepEqual(textOf(film), ['Film', ''])
})
