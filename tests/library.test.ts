import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  arrangementLabels,
  filterOptions,
  reorder,
  sortOptions,
  tickedFilters,
  tickedOrder,
  toggleFilter
} from '@/screens/library/arrangement-options.ts'
import { NO_MATCHES, libraryGroup } from '@/screens/library/library-group.ts'
import {
  NOTHING_READ,
  arrangementOf,
  withArrangement,
  withShelf
} from '@/screens/library/library-state.ts'
import {
  type Shelf,
  fillShelf,
  isRunningOut,
  readMore,
  refreshShelf,
  stalePage
} from '@/screens/library/shelf.ts'
import { focusedIn, move } from '@/shared/focus/moves.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type Library, librariesOf } from '@/shared/jellyfin/library.ts'
import { type Listing, NO_FILTERS } from '@/shared/jellyfin/listing.ts'
import { STRINGS } from '@/shared/language/strings.ts'
import { posterItem } from '@/widgets/titles/poster-item.ts'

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
const filmsByName: Listing = {
  library: films,
  sort: 'name',
  isReversed: false,
  filters: NO_FILTERS
}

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
  const shelf = await fillShelf(client, filmsByName)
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
  const first = await fillShelf(client, filmsByName)
  assert.equal(isRunningOut(first, 0), false)
  assert.equal(isRunningOut(first, 60), true)
  const all = await readMore(
    client,
    filmsByName,
    await readMore(client, filmsByName, first)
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
  const first = await fillShelf(client, filmsByName)
  library = ['new', ...library]
  const more = await readMore(client, filmsByName, first)
  assert.deepEqual(idsOf(more), range(0, 150))
  assert.equal(isRunningOut(more, 149), false)
})

test('a library that shrank while it was read stops asking for more', async () => {
  let library = range(0, 150)
  serve(() => library)
  const first = await fillShelf(client, filmsByName)
  library = range(0, 100)
  const more = await readMore(client, filmsByName, first)
  assert.equal(isRunningOut(more, 99), false)
})

test('coming back reads again only the part around the title left', async () => {
  const calls = serve(() => range(0, 250))
  const shelf = await readMore(
    client,
    filmsByName,
    await fillShelf(client, filmsByName)
  )
  calls.length = 1
  const fresh = await refreshShelf(client, filmsByName, shelf, 130)
  assert.deepEqual(askedFor(calls.slice(1)), [[100, 100]])
  assert.deepEqual(idsOf(fresh), range(0, 200))
  assert.equal(fresh.titles[130]?.UserData?.Played, true)
  assert.equal(fresh.titles[30], shelf.titles[30])
})

test('coming back to a library that changed keeps everything read before', async () => {
  let library = range(0, 250)
  const calls = serve(() => library)
  const shelf = await readMore(
    client,
    filmsByName,
    await fillShelf(client, filmsByName)
  )
  library = ['new', ...library]
  calls.length = 0
  const fresh = await refreshShelf(client, filmsByName, shelf, 199)
  assert.deepEqual(idsOf(fresh), ['new', ...range(0, 250)])
  assert.deepEqual(askedFor(calls), [
    [100, 100],
    [0, 500]
  ])
})

test('a large library that changed is read again in parts', async () => {
  let library = range(0, 3000)
  serve(() => library)
  const shelf = await fillShelf(client, filmsByName, 1200)
  library = library.slice(1)
  const calls = serve(() => library)
  const fresh = await refreshShelf(client, filmsByName, shelf, 1100)
  assert.deepEqual(askedFor(calls).slice(1), [
    [0, 500],
    [500, 500],
    [1000, 500]
  ])
  assert.deepEqual(idsOf(fresh), range(1, 1501))
})

test('only the parts on screen that were not read lately are stale', async () => {
  serve(() => range(0, 250))
  const shelf = await fillShelf(client, filmsByName, 250)
  assert.equal(stalePage(shelf, 10, new Set()), 0)
  assert.equal(stalePage(shelf, 10, new Set([0])), null)
  assert.equal(stalePage(shelf, 95, new Set([0])), 1)
  assert.equal(stalePage(shelf, 249, new Set([2])), null)
})

test('an empty library is read again on coming back', async () => {
  serve(() => [])
  const shelf = await fillShelf(client, filmsByName)
  assert.equal(stalePage(shelf, 0, new Set()), 0)
})

test('each library keeps its own place, below the list of libraries', () => {
  const libraries = [films, { ...films, id: 'lib2' }]
  const inFilms = libraryGroup(libraries, films, ['a', 'b', 'c'], false)
  const inOther = libraryGroup(libraries, libraries[1]!, ['x', 'y'], false)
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

async function askedOf(listing: Listing) {
  const calls = serve(() => [])
  await fillShelf(client, listing)
  return calls[0]!.searchParams
}

test('the server sorts the newest and the best first, and equals by name', async () => {
  const sortedBy = async (listing: Partial<Listing>) => {
    const query = await askedOf({ ...filmsByName, ...listing })
    return [query.get('sortBy'), query.get('sortOrder')]
  }
  const newestFirst = 'Descending,Ascending'
  assert.deepEqual(await sortedBy({ sort: 'released' }), [
    'PremiereDate,SortName',
    newestFirst
  ])
  assert.deepEqual(await sortedBy({ sort: 'rating' }), [
    'CommunityRating,SortName',
    newestFirst
  ])
})

test('a reversed order starts from Z, the oldest or the lowest rated', async () => {
  const orderOf = async (sort: Listing['sort']) =>
    (await askedOf({ ...filmsByName, sort, isReversed: true })).get('sortOrder')
  assert.equal(await orderOf('name'), 'Descending')
  assert.equal(await orderOf('released'), 'Ascending,Ascending')
  assert.equal(await orderOf('rating'), 'Ascending,Ascending')
})

test('the order is reversed and put back from the same option', () => {
  const byName = arrangementOf(NOTHING_READ, 'lib1')
  const reverse = sortOptions(STRINGS['en-GB']).at(-1)!
  assert.equal(reverse.label, 'Reverse order')
  const reversed = reorder(byName, reverse.key)
  assert.deepEqual(tickedOrder(reversed), ['name', reverse.key])
  assert.equal(
    arrangementLabels(reversed, STRINGS['en-GB']).sort,
    'Sort: Name, reversed'
  )
  assert.deepEqual(reorder(reversed, reverse.key), byName)
  assert.deepEqual(tickedOrder(reorder(byName, 'rating')), ['rating'])
})

test('the server applies every chosen filter at once, and none by default', async () => {
  const all = await askedOf({
    ...filmsByName,
    filters: {
      unwatched: true,
      favourites: true,
      genres: ['Comedy', 'Sci-Fi & Fantasy']
    }
  })
  assert.equal(all.get('isPlayed'), 'false')
  assert.equal(all.get('isFavorite'), 'true')
  assert.equal(all.get('genres'), 'Comedy|Sci-Fi & Fantasy')
  const none = await askedOf(filmsByName)
  assert.equal(none.has('isPlayed'), false)
  assert.equal(none.has('isFavorite'), false)
  assert.equal(none.has('genres'), false)
})

test('the genres offered are those of the library', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (url: string) => {
    calls.push(url)
    const Items = [
      { Id: 'g1', Name: 'Comedy' },
      { Id: 'g2', Name: 'Drama' }
    ]
    return new Response(JSON.stringify({ Items }))
  }) as typeof fetch
  assert.deepEqual(await client.genresIn(films), ['Comedy', 'Drama'])
  assert.deepEqual(calls, [
    'http://tv/Genres?userId=u1&parentId=lib1&includeItemTypes=Movie&sortBy=SortName'
  ])
})

test('filters are ticked one by one and unticked the same way', () => {
  const [unwatched, , comedy, drama] = filterOptions(
    ['Comedy', 'Drama'],
    STRINGS['en-GB']
  ).map(({ key }) => key)
  const chosen = [unwatched!, comedy!, drama!].reduce(toggleFilter, NO_FILTERS)
  assert.deepEqual(chosen, {
    unwatched: true,
    favourites: false,
    genres: ['Comedy', 'Drama']
  })
  assert.deepEqual(tickedFilters(chosen), [unwatched, comedy, drama])
  assert.deepEqual(toggleFilter(chosen, comedy!).genres, ['Drama'])
  assert.equal(toggleFilter(chosen, unwatched!).unwatched, false)
})

test('the buttons say how the library is sorted and filtered', () => {
  const labelsOf = (filters: Partial<typeof NO_FILTERS>) =>
    arrangementLabels(
      {
        sort: 'rating',
        isReversed: false,
        filters: { ...NO_FILTERS, ...filters }
      },
      STRINGS['en-GB']
    )
  assert.deepEqual(labelsOf({}), { sort: 'Sort: Rating', filter: 'Filter' })
  assert.equal(
    labelsOf({ unwatched: true, genres: ['Drama'] }).filter,
    'Filter: Unwatched, Drama'
  )
  assert.equal(
    labelsOf({ favourites: true, genres: ['Drama', 'War', 'Crime'] }).filter,
    'Filter: Favourites, Drama +2'
  )
})

test('each library keeps its own sorting and filters', () => {
  const byRating = {
    sort: 'rating',
    isReversed: false,
    filters: NO_FILTERS
  } as const
  const state = withArrangement(NOTHING_READ, 'lib1', () => byRating)
  assert.equal(arrangementOf(state, 'lib1').sort, 'rating')
  assert.equal(arrangementOf(state, 'lib2').sort, 'name')
})

test('titles read for an earlier choice are neither kept nor let back in', () => {
  const shelf: Shelf = { titles: [], read: 0, total: 0 }
  const byName = arrangementOf(NOTHING_READ, 'lib1')
  const read = withShelf(NOTHING_READ, 'lib1', byName, shelf)
  assert.equal(read.shelves['lib1'], shelf)
  const byRating = {
    sort: 'rating',
    isReversed: false,
    filters: NO_FILTERS
  } as const
  const changed = withArrangement(read, 'lib1', () => byRating)
  assert.equal(changed.shelves['lib1'], undefined)
  const late = withShelf(changed, 'lib1', byName, shelf)
  assert.equal(late.shelves['lib1'], undefined)
  assert.equal(
    withShelf(changed, 'lib1', byRating, shelf).shelves['lib1'],
    shelf
  )
})

test('with no matches, Down reaches the button that clears the filters', () => {
  const none = libraryGroup([films], films, [], true)
  const onClear = move(none, {}, 'down')
  assert.equal(focusedIn(none, onClear)?.group, NO_MATCHES)
  const cleared = libraryGroup([films], films, ['a', 'b'], false)
  assert.equal(focusedIn(cleared, onClear)?.item, 'a')
})
