import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { focusedIn, move } from '@/focus/moves.ts'
import { JellyfinClient } from '@/jellyfin/client.ts'
import { type Library, librariesOf } from '@/jellyfin/library.ts'
import { libraryGroup } from '@/library/library-group.ts'
import {
  type Shelf,
  fillShelf,
  isRunningOut,
  readMore,
  refreshShelf,
  stalePage
} from '@/library/shelf.ts'
import { posterItem } from '@/titles/poster-item.ts'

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

const films: Library = { id: 'lib1', name: 'Films', holds: 'Movie' }

const range = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, at) => `t${from + at}`)

function serve(library: () => readonly string[]) {
  const calls: URL[] = []
  globalThis.fetch = (async (address: string) => {
    const url = new URL(address)
    calls.push(url)
    const start = Number(url.searchParams.get('startIndex'))
    const limit = Number(url.searchParams.get('limit'))
    const Items = library()
      .slice(start, start + limit)
      .map((Id) => ({ Id, Name: Id, UserData: { Played: calls.length > 1 } }))
    return new Response(
      JSON.stringify({ Items, TotalRecordCount: library().length })
    )
  }) as typeof fetch
  return calls
}

const idsOf = ({ titles }: Shelf) => titles.map(({ Id }) => Id)
const askedFor = (calls: readonly URL[]) =>
  calls.map(({ searchParams }) => [
    Number(searchParams.get('startIndex')),
    Number(searchParams.get('limit'))
  ])

test('only libraries of films and of series are listed', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (url: string) => {
    calls.push(url)
    const Items = [
      { Id: 'a', Name: 'Films', CollectionType: 'movies' },
      { Id: 'b', Name: 'Music', CollectionType: 'music' },
      { Id: 'c', Name: 'Series', CollectionType: 'tvshows' },
      { Id: 'd', Name: 'Mixed' }
    ]
    return new Response(JSON.stringify({ Items }))
  }) as typeof fetch
  assert.deepEqual(await librariesOf(client), [
    { id: 'a', name: 'Films', holds: 'Movie' },
    { id: 'c', name: 'Series', holds: 'Series' }
  ])
  assert.deepEqual(calls, ['http://tv/UserViews?userId=u1'])
})

test('a library opens with its first titles by name', async () => {
  const calls = serve(() => range(0, 250))
  const shelf = await fillShelf(client, films)
  assert.deepEqual(idsOf(shelf), range(0, 100))
  const query = calls[0]!.searchParams
  assert.equal(query.get('parentId'), 'lib1')
  assert.equal(query.get('includeItemTypes'), 'Movie')
  assert.equal(query.get('recursive'), 'true')
  assert.equal(query.get('sortBy'), 'SortName')
  assert.equal(query.get('sortOrder'), 'Ascending')
})

test('scrolling reads on from where the last page ended, until the end', async () => {
  const calls = serve(() => range(0, 250))
  const first = await fillShelf(client, films)
  assert.equal(isRunningOut(first, 0), false)
  assert.equal(isRunningOut(first, 60), true)
  const all = await readMore(
    client,
    films,
    await readMore(client, films, first)
  )
  assert.deepEqual(idsOf(all), range(0, 250))
  assert.equal(isRunningOut(all, 249), false)
  assert.deepEqual(askedFor(calls), [
    [0, 100],
    [100, 100],
    [200, 100]
  ])
})

test('a title pushed onto the next page by a new one is listed once', async () => {
  let library = range(0, 150)
  serve(() => library)
  const first = await fillShelf(client, films)
  library = ['new', ...library]
  const more = await readMore(client, films, first)
  assert.deepEqual(idsOf(more), range(0, 150))
  assert.equal(isRunningOut(more, 149), false)
})

test('a library that shrank while it was read stops asking for more', async () => {
  let library = range(0, 150)
  serve(() => library)
  const first = await fillShelf(client, films)
  library = range(0, 100)
  const more = await readMore(client, films, first)
  assert.equal(isRunningOut(more, 99), false)
})

test('coming back reads again only the part around the title left', async () => {
  const calls = serve(() => range(0, 250))
  const shelf = await readMore(client, films, await fillShelf(client, films))
  calls.length = 1
  const fresh = await refreshShelf(client, films, shelf, 130)
  assert.deepEqual(askedFor(calls.slice(1)), [[100, 100]])
  assert.deepEqual(idsOf(fresh), range(0, 200))
  assert.equal(fresh.titles[130]?.UserData?.Played, true)
  assert.equal(fresh.titles[30], shelf.titles[30])
})

test('coming back to a library that changed keeps everything read before', async () => {
  let library = range(0, 250)
  const calls = serve(() => library)
  const shelf = await readMore(client, films, await fillShelf(client, films))
  library = ['new', ...library]
  calls.length = 0
  const fresh = await refreshShelf(client, films, shelf, 199)
  assert.deepEqual(idsOf(fresh), ['new', ...range(0, 250)])
  assert.deepEqual(askedFor(calls), [
    [100, 100],
    [0, 500]
  ])
})

test('a large library that changed is read again in parts', async () => {
  let library = range(0, 3000)
  serve(() => library)
  const shelf = await fillShelf(client, films, 1200)
  library = library.slice(1)
  const calls = serve(() => library)
  const fresh = await refreshShelf(client, films, shelf, 1100)
  assert.deepEqual(askedFor(calls).slice(1), [
    [0, 500],
    [500, 500],
    [1000, 500]
  ])
  assert.deepEqual(idsOf(fresh), range(1, 1501))
})

test('only the parts on screen that were not read lately are stale', async () => {
  serve(() => range(0, 250))
  const shelf = await fillShelf(client, films, 250)
  assert.equal(stalePage(shelf, 10, new Set()), 0)
  assert.equal(stalePage(shelf, 10, new Set([0])), null)
  assert.equal(stalePage(shelf, 95, new Set([0])), 1)
  assert.equal(stalePage(shelf, 249, new Set([2])), null)
})

test('an empty library is read again on coming back', async () => {
  serve(() => [])
  const shelf = await fillShelf(client, films)
  assert.equal(stalePage(shelf, 0, new Set()), 0)
})

test('each library keeps its own place, below the list of libraries', () => {
  const libraries = [films, { ...films, id: 'lib2' }]
  const inFilms = libraryGroup(libraries, films, ['a', 'b', 'c'])
  const inOther = libraryGroup(libraries, libraries[1]!, ['x', 'y'])
  assert.equal(focusedIn(inFilms, {})?.item, 'lib1')
  const onB = move(inFilms, move(inFilms, {}, 'down'), 'right')
  assert.equal(focusedIn(inFilms, onB)?.item, 'b')
  const there = move(inOther, move(inOther, onB, 'up'), 'down')
  assert.equal(focusedIn(inOther, there)?.item, 'x')
  assert.equal(focusedIn(inFilms, there)?.item, 'b')
})

test('a poster counts the episodes left to watch, and none once all are watched', () => {
  const series = { Id: 's', Name: 'S' }
  const unwatchedIn = (UserData: object) =>
    posterItem({ ...series, UserData }, null).unwatched
  assert.equal(unwatchedIn({ UnplayedItemCount: 12 }), 12)
  assert.equal(unwatchedIn({ UnplayedItemCount: 0, Played: true }), null)
  assert.equal(unwatchedIn({}), null)
})
