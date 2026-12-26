import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  type Direction,
  type FocusGroup,
  type Places,
  focusedIn,
  move,
  settle
} from '../src/focus/moves.ts'

const films: FocusGroup = {
  kind: 'row',
  name: 'films',
  children: ['a', 'b', 'c']
}

test('focus starts on the first title and Right moves it to the next', () => {
  assert.equal(focusedIn(films, {})?.item, 'a')
  assert.equal(focusedIn(films, move(films, {}, 'right'))?.item, 'b')
})

test('focus stays put at both ends of a row', () => {
  const atEnd = move(films, move(films, {}, 'right'), 'right')
  assert.equal(focusedIn(films, move(films, {}, 'left'))?.item, 'a')
  assert.equal(focusedIn(films, move(films, atEnd, 'right'))?.item, 'c')
})

test('an empty row has nothing focused', () => {
  const empty: FocusGroup = { ...films, children: [] }
  assert.equal(focusedIn(empty, move(empty, {}, 'right')), null)
})

const go = (group: FocusGroup, places: Places, ...directions: Direction[]) =>
  directions.reduce((at, direction) => move(group, at, direction), places)

const home: FocusGroup = {
  kind: 'column',
  name: 'home',
  children: [films, { kind: 'row', name: 'series', children: ['x', 'y'] }]
}

test('each row remembers its last title when focus leaves and returns', () => {
  const inSeries = go(home, {}, 'right', 'right', 'down')
  assert.deepEqual(focusedIn(home, inSeries), {
    group: 'series',
    item: 'x',
    index: 0
  })
  assert.deepEqual(focusedIn(home, go(home, inSeries, 'right', 'up')), {
    group: 'films',
    item: 'c',
    index: 2
  })
  assert.equal(
    focusedIn(home, go(home, inSeries, 'right', 'up', 'down'))?.item,
    'y'
  )
})

test('moving down skips a row with nothing in it', () => {
  const gap: FocusGroup = { kind: 'row', name: 'gap', children: [] }
  const withGap: FocusGroup = {
    ...home,
    children: [gap, films, { ...gap, name: 'gap2' }, home.children[1]!]
  }
  assert.equal(focusedIn(withGap, {})?.item, 'a')
  assert.equal(focusedIn(withGap, go(withGap, {}, 'down'))?.item, 'x')
})

const posters: FocusGroup = {
  kind: 'grid',
  name: 'posters',
  columns: 3,
  children: ['1', '2', '3', '4', '5']
}

test('a grid moves by one across and by a whole line up and down', () => {
  assert.equal(focusedIn(posters, go(posters, {}, 'right', 'down'))?.item, '5')
  assert.equal(
    focusedIn(posters, go(posters, {}, 'right', 'down', 'left', 'up'))?.item,
    '1'
  )
})

test('focus stays put at the edges of a grid', () => {
  assert.equal(
    focusedIn(posters, go(posters, {}, 'right', 'right', 'right'))?.item,
    '3'
  )
  assert.equal(focusedIn(posters, go(posters, {}, 'down', 'left'))?.item, '4')
  assert.equal(
    focusedIn(posters, go(posters, {}, 'down', 'right', 'right'))?.item,
    '5'
  )
  assert.equal(focusedIn(posters, go(posters, {}, 'down', 'down'))?.item, '4')
})

test('Down over a gap in the last line of a grid goes to its last title', () => {
  assert.equal(
    focusedIn(posters, go(posters, {}, 'right', 'right', 'down'))?.item,
    '5'
  )
})

test('Up from the top line of a grid leaves it, and Down returns to the same title', () => {
  const library: FocusGroup = {
    kind: 'column',
    name: 'library',
    children: [
      { kind: 'row', name: 'libraries', children: ['Films', 'Series'] },
      posters
    ]
  }
  const onLibraries = go(library, {}, 'down', 'right', 'up')
  assert.equal(focusedIn(library, onLibraries)?.item, 'Films')
  assert.equal(focusedIn(library, go(library, onLibraries, 'down'))?.item, '2')
})

const filmsNow = (...children: string[]): FocusGroup => ({ ...films, children })

test('focus stays on the same title when titles are added before it', () => {
  const onB = go(films, {}, 'right')
  assert.deepEqual(focusedIn(filmsNow('new', 'a', 'b', 'c'), onB), {
    group: 'films',
    item: 'b',
    index: 2
  })
})

test('focus goes to the title that takes the place of a removed one', () => {
  const onB = go(films, {}, 'right')
  assert.equal(focusedIn(filmsNow('a', 'c'), onB)?.item, 'c')
})

test('focus goes to the last title when the list shrinks past it', () => {
  const onC = go(films, {}, 'right', 'right')
  assert.equal(focusedIn(filmsNow('a'), onC)?.item, 'a')
})

test('a row that empties hands focus to the nearest one, and gets it back when it refills', () => {
  const series = home.children[1]!
  const onX = go(home, {}, 'down')
  const emptied: FocusGroup = {
    kind: 'column',
    name: 'home',
    children: [films, { kind: 'row', name: 'series', children: [] }]
  }
  assert.equal(focusedIn(emptied, onX)?.item, 'a')
  assert.equal(
    focusedIn({ ...emptied, children: [films, series] }, onX)?.item,
    'x'
  )
})

test('a title chosen without moving first is still the focused one after the list changes', () => {
  const chosen = settle(films, {})
  assert.equal(focusedIn(filmsNow('new', 'a', 'b'), chosen)?.item, 'a')
})

test('a row left without moving along it keeps its title when the list changes', () => {
  const below = go(home, {}, 'down')
  const refreshed: FocusGroup = {
    kind: 'column',
    name: 'home',
    children: [filmsNow('new', 'a', 'b'), home.children[1]!]
  }
  assert.equal(focusedIn(refreshed, go(refreshed, below, 'up'))?.item, 'a')
})
