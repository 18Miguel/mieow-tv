import assert from 'node:assert/strict'
import { type TestContext, afterEach, test } from 'node:test'

import { titlesInLibrary } from '@/screens/search/titles-in-library.ts'
import {
  type Direction,
  type Places,
  focusedIn,
  move
} from '@/shared/focus/moves.ts'
import {
  JellyfinClient,
  ServerUnreachableError
} from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import {
  SEARCH_FIELD,
  searchGroup,
  titleAt
} from '@/widgets/search-parts/search-group.ts'
import {
  NOTHING_SEARCHED,
  withFailure,
  withOpenedResults,
  withFound,
  withText
} from '@/widgets/search-parts/search-state.ts'
import { type Found, startSearch } from '@/widgets/search-parts/start-search.ts'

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

type Answer = () => void

function serve() {
  const calls: URL[] = []
  const answers = new Map<string, Answer[]>()
  globalThis.fetch = ((address: string) => {
    const url = new URL(address)
    calls.push(url)
    const term = url.searchParams.get('searchTerm') ?? ''
    const type = url.searchParams.get('includeItemTypes')
    return new Promise<Response>((resolve) => {
      const answer = () =>
        resolve(
          new Response(
            JSON.stringify({ Items: [{ Id: `${type} ${term}`, Name: term }] })
          )
        )
      answers.set(term, [...(answers.get(term) ?? []), answer])
    })
  }) as typeof fetch
  return {
    calls,
    answer: (term: string) => answers.get(term)?.forEach((send) => send())
  }
}

const settled = () => new Promise((resolve) => setImmediate(resolve))

function search(term: string) {
  const found: Found<MediaItem>[] = []
  const errors: unknown[] = []
  const cancel = startSearch({
    find: titlesInLibrary(client),
    term,
    onFound: (next) => found.push(next),
    onError: (error) => errors.push(error)
  })
  return { found, errors, cancel }
}

const mockTimers = (context: TestContext) =>
  context.mock.timers.enable({ apis: ['setTimeout'] })

test('typing quickly asks the server once, for what was typed last', async (context) => {
  mockTimers(context)
  const { calls } = serve()
  search('ma').cancel()
  context.mock.timers.tick(200)
  search('mar')
  context.mock.timers.tick(200)
  await settled()
  assert.equal(calls.length, 0)
  context.mock.timers.tick(200)
  await settled()
  assert.deepEqual(
    calls.map(({ searchParams }) => searchParams.get('searchTerm')),
    ['mar', 'mar']
  )
})

test('films and series are asked for apart, so neither crowds out the other', async (context) => {
  mockTimers(context)
  const { calls, answer } = serve()
  const { found } = search('pão & água')
  context.mock.timers.tick(400)
  await settled()
  assert.deepEqual(
    calls.map(({ pathname, searchParams }) => [
      pathname,
      searchParams.get('includeItemTypes'),
      searchParams.get('searchTerm'),
      searchParams.get('recursive')
    ]),
    [
      ['/Items', 'Movie', 'pão & água', 'true'],
      ['/Items', 'Series', 'pão & água', 'true']
    ]
  )
  answer('pão & água')
  await settled()
  assert.deepEqual(found, [
    {
      term: 'pão & água',
      films: [{ Id: 'Movie pão & água', Name: 'pão & água' }],
      series: [{ Id: 'Series pão & água', Name: 'pão & água' }]
    }
  ])
})

test('a late answer never replaces a newer one', async (context) => {
  mockTimers(context)
  const { answer } = serve()
  const older = search('ma')
  context.mock.timers.tick(400)
  await settled()
  older.cancel()
  const newer = search('mar')
  context.mock.timers.tick(400)
  await settled()
  answer('mar')
  await settled()
  answer('ma')
  await settled()
  assert.deepEqual(older.found, [])
  assert.deepEqual(
    newer.found.map(({ term }) => term),
    ['mar']
  )
})

test('a search the server did not answer is reported, unless a newer one took its place', async (context) => {
  mockTimers(context)
  globalThis.fetch = (() =>
    Promise.reject(new TypeError('no network'))) as typeof fetch
  const failed = search('ma')
  const replaced = search('mar')
  context.mock.timers.tick(400)
  replaced.cancel()
  await settled()
  assert.equal(failed.errors.length, 1)
  assert.ok(failed.errors[0] instanceof ServerUnreachableError)
  assert.deepEqual(replaced.errors, [])
})

const title = (Id: string) => ({ Id, Name: Id })
const mar: Found<MediaItem> = {
  term: 'mar',
  films: [title('f1'), title('f2'), title('f3')],
  series: [title('s1'), title('s2')]
}

const go = (
  found: Found<MediaItem> | null,
  places: Places,
  ...directions: Direction[]
) =>
  directions.reduce(
    (at, direction) => move(searchGroup(found), at, direction),
    places
  )
const focusedOn = (found: Found<MediaItem> | null, places: Places) =>
  focusedIn(searchGroup(found), places)
const titleOn = (found: Found<MediaItem>, places: Places) =>
  titleAt(found, focusedOn(found, places))?.Id ?? null

test('Down goes from the field to the films, then to the series, and Up returns', () => {
  assert.equal(focusedOn(mar, {})?.item, SEARCH_FIELD)
  const onFilms = go(mar, {}, 'down')
  assert.equal(titleOn(mar, onFilms), 'f1')
  const onSeries = go(mar, onFilms, 'right', 'down')
  assert.equal(titleOn(mar, onSeries), 's1')
  const back = go(mar, onSeries, 'up')
  assert.equal(titleOn(mar, back), 'f2')
  assert.equal(focusedOn(mar, go(mar, back, 'up'))?.item, SEARCH_FIELD)
})

test('Down reaches the series when no film was found, and stays on the field when nothing was', () => {
  const onlySeries = { ...mar, films: [] }
  assert.equal(titleOn(onlySeries, go(onlySeries, {}, 'down')), 's1')
  const nothing = { ...onlySeries, series: [] }
  assert.equal(focusedOn(nothing, go(nothing, {}, 'down'))?.item, SEARCH_FIELD)
})

test('new results are entered from their first title', () => {
  const inOldResults = go(mar, {}, 'down', 'right', 'right', 'up')
  const marte = { ...mar, term: 'marte' }
  assert.equal(titleOn(marte, go(marte, inOldResults, 'down')), 'f1')
})

test('Up from the field stays there, because the field takes the place of the nav bar', () => {
  assert.equal(focusedOn(mar, go(mar, {}, 'up'))?.item, SEARCH_FIELD)
})

test('the last results stay while typing goes on, and go when the field is emptied', () => {
  const searched = withFound(withText(NOTHING_SEARCHED, 'mar'), mar)
  assert.equal(withText(searched, 'mart').found, mar)
  assert.deepEqual(withText(searched, ' '), { text: ' ', found: null })
})

test('an answer for words no longer in the field is thrown away', () => {
  const emptied = withText(withText(NOTHING_SEARCHED, 'mar'), '')
  assert.equal(withFound(emptied, mar), emptied)
})

test('opening a title while more was typed returns to the results it was in', () => {
  const searched = withFound(withText(NOTHING_SEARCHED, 'mar'), mar)
  assert.deepEqual(withOpenedResults(withText(searched, 'mart')), {
    text: 'mar',
    found: mar
  })
  assert.equal(withOpenedResults(searched), searched)
})

test('a failed search takes away results for other words, and keeps those for the same ones', () => {
  const searched = withFound(withText(NOTHING_SEARCHED, 'mar'), mar)
  assert.equal(withFailure(searched, 'mar').found, mar)
  assert.equal(withFailure(withText(searched, 'mart'), 'mart').found, null)
})
