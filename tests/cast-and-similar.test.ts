import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { detailsGroup, rowsBelow } from '@/screens/details/details-rows.ts'
import {
  type Direction,
  type Places,
  focusedIn,
  move,
  settle
} from '@/shared/focus/moves.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { rememberSimilar } from '@/shared/jellyfin/similar.ts'
import { initialsOf } from '@/shared/ui/initials.ts'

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

const titles = (...ids: string[]) => ids.map((Id) => ({ Id, Name: Id }))
const idsOf = (items: readonly { readonly Id: string }[]) =>
  items.map(({ Id }) => Id)

function answer(...bodies: { status?: number; items?: object[] }[]): string[] {
  const calls: string[] = []
  globalThis.fetch = (async (url: string) => {
    calls.push(decodeURIComponent(url))
    const { status = 200, items: Items = [] } = bodies.shift() ?? {}
    return new Response(JSON.stringify({ Items }), { status })
  }) as typeof fetch
  return calls
}

test('a person has their films and series in this library, newest first', async () => {
  const calls = answer({ items: titles('film', 'show') })
  assert.deepEqual(idsOf(await client.titlesWith('p1')), ['film', 'show'])
  assert.deepEqual(calls, [
    'http://tv/Items?userId=u1&personIds=p1&includeItemTypes=Movie,Series&recursive=true&sortBy=PremiereDate&sortOrder=Descending'
  ])
})

test('coming back finds the same similar titles in the same order, read again', async () => {
  const similarTo = rememberSimilar(client, 20)
  const calls = answer(
    { items: titles('a', 'b', 'c') },
    { items: titles('c', 'a', 'b') }
  )
  assert.deepEqual(idsOf(await similarTo('i')), ['a', 'b', 'c'])
  assert.deepEqual(idsOf(await similarTo('i')), ['a', 'b', 'c'])
  assert.deepEqual(calls, [
    'http://tv/Items/i/Similar?userId=u1&limit=20',
    'http://tv/Items?userId=u1&ids=a,b,c'
  ])
})

test('a similar title removed from the server is left out on coming back', async () => {
  const similarTo = rememberSimilar(client, 20)
  answer({ items: titles('a', 'b') }, { items: titles('b') })
  await similarTo('i')
  assert.deepEqual(idsOf(await similarTo('i')), ['b'])
})

test('a title with nothing similar does not ask for the whole library', async () => {
  const similarTo = rememberSimilar(client, 20)
  const calls = answer({}, { items: titles('everything') })
  await similarTo('i')
  assert.deepEqual(await similarTo('i'), [])
  assert.equal(calls.length, 1)
})

test('similar titles that failed to load are asked for again', async () => {
  const similarTo = rememberSimilar(client, 20)
  answer({ status: 500 }, { items: titles('a') })
  await assert.rejects(similarTo('i'))
  assert.deepEqual(idsOf(await similarTo('i')), ['a'])
})

test('a person without a photo has the initials of their first and last names', () => {
  assert.equal(initialsOf('Ana de Armas'), 'AA')
  assert.equal(initialsOf(' élodie  yung '), 'ÉY')
  assert.equal(initialsOf('Zendaya'), 'Z')
  assert.equal(initialsOf(''), '')
})

const season = (Id: string, ...episodes: string[]) => ({
  season: { Id, Name: Id },
  episodes: titles(...episodes)
})
const cast = [{ key: '0' }, { key: '1' }]
const film = { seasons: [], cast, similar: titles('x', 'y') }

const goingDown = (group: ReturnType<typeof detailsGroup>, times: number) => {
  const presses = Array.from({ length: times }, (): Direction => 'down')
  const places = presses.reduce<Places>(
    (at, direction) => move(group, at, direction),
    settle(group, {})
  )
  return focusedIn(group, places)?.group
}

test('Down from a film’s buttons reaches the cast, then the similar titles', () => {
  const group = detailsGroup(film, { canPlay: true })
  assert.equal(goingDown(group, 0), 'details-buttons')
  assert.equal(goingDown(group, 1), 'cast')
  assert.equal(goingDown(group, 2), 'similar')
  assert.deepEqual(rowsBelow(film), ['cast', 'similar'])
})

test('an empty row is neither shown nor stopped at', () => {
  const uncredited = { ...film, cast: [] }
  const group = detailsGroup(uncredited, { canPlay: true })
  assert.equal(goingDown(group, 1), 'similar')
  assert.deepEqual(rowsBelow(uncredited), ['similar'])
  assert.deepEqual(rowsBelow({ seasons: [], cast: [], similar: [] }), [])
})

test('a series has its seasons before its cast, starting at the next episode', () => {
  const series = {
    ...film,
    seasons: [season('s1', 'e1'), season('s2', 'f1', 'f2')]
  }
  const group = detailsGroup(series, {
    canPlay: true,
    startsAt: { Id: 'f2', SeasonId: 's2' }
  })
  assert.equal(goingDown(group, 1), 's2')
  assert.equal(goingDown(group, 2), 'cast')
  assert.deepEqual(rowsBelow(series), ['s1', 's2', 'cast', 'similar'])
})
