import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  NO_TITLES,
  SEARCH_BUTTON,
  TOOLS,
  discoverGroup,
  discoverRowsGroup,
  titleAt
} from '@/screens/discover/discover-rows.ts'
import { focusedIn, move } from '@/shared/focus/moves.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { SeerrClient } from '@/shared/seerr/client.ts'
import { titleOf } from '@/shared/seerr/seerr-title.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const seerr = new SeerrClient(
  new JellyfinClient('http://tv', 'dev1', {
    server: 'http://tv',
    token: 'tok',
    userId: 'u1',
    userName: 'Someone'
  })
)

function serve(pages: readonly (object[] | number)[]) {
  const calls: URL[] = []
  globalThis.fetch = (async (address: string) => {
    const url = new URL(address)
    calls.push(url)
    const page = pages[Number(url.searchParams.get('page')) - 1] ?? []
    return typeof page === 'number'
      ? new Response('', { status: page })
      : new Response(JSON.stringify({ results: page }))
  }) as typeof fetch
  return calls
}

const film = (id: number) => ({ id, mediaType: 'movie', title: `Film ${id}` })
const show = (id: number) => ({ id, mediaType: 'tv', name: `Show ${id}` })

test('films and series are found apart, without people or collections', async () => {
  const calls = serve([
    [
      show(1),
      { id: 2, mediaType: 'person', name: 'Someone' },
      film(3),
      { id: 4, mediaType: 'collection', title: 'Films' }
    ]
  ])
  const { films, series } = await seerr.titlesMatching('pão & água')
  assert.deepEqual(
    films.map(({ Id }) => Id),
    ['film 3']
  )
  assert.deepEqual(
    series.map(({ Id }) => Id),
    ['series 1']
  )
  for (const url of calls) {
    assert.equal(url.pathname, '/Litefin/Seerr/Search')
    assert.equal(url.searchParams.get('query'), 'pão & água')
  }
})

test('several pages are read, so many series do not hide the films, and repeats go', async () => {
  serve([[show(1), show(2)], [show(2), film(3)], [film(4)]])
  const { films, series } = await seerr.titlesMatching('star')
  assert.deepEqual(
    films.map(({ tmdbId }) => tmdbId),
    [3, 4]
  )
  assert.deepEqual(
    series.map(({ tmdbId }) => tmdbId),
    [1, 2]
  )
})

test('found titles carry the same marks as the rows of Discover', async () => {
  serve([[{ ...film(3), mediaInfo: { status: 2 } }]])
  const { films } = await seerr.titlesMatching('film')
  assert.equal(films[0]?.status, 'requested')
})

test('a search Seerr cannot answer is reported', async () => {
  serve([502, [film(1)]])
  await assert.rejects(seerr.titlesMatching('film'))
})

test('Discover opens on its first title, with Search above it', () => {
  const titles = { ...NO_TITLES, 'popular-films': [titleOf('film', film(7))] }
  const group = discoverGroup(titles)
  assert.equal(titleAt(titles, focusedIn(group, {}))?.Id, 'film 7')
  const above = focusedIn(group, move(group, {}, 'up'))
  assert.deepEqual([above?.group, above?.item], [TOOLS, SEARCH_BUTTON])
  assert.equal(titleAt(titles, above), null)
})

test('focusing Search keeps the last title on screen, and Down returns to it', () => {
  const titles = {
    ...NO_TITLES,
    trending: [titleOf('film', film(1)), titleOf('film', film(2))]
  }
  const group = discoverGroup(titles)
  const onSecond = move(group, {}, 'right')
  const onSearch = move(group, onSecond, 'up')
  assert.equal(focusedIn(group, onSearch)?.item, SEARCH_BUTTON)
  const shown = focusedIn(discoverRowsGroup(titles), onSearch)
  assert.equal(titleAt(titles, shown)?.Id, 'film 2')
  const back = focusedIn(group, move(group, onSearch, 'down'))
  assert.equal(titleAt(titles, back)?.Id, 'film 2')
})
