import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  type Direction,
  type FocusGroup,
  type Places,
  focusedIn,
  move,
  settle
} from '@/shared/focus/moves.ts'
import {
  SCREEN_LAYER,
  changePlaces,
  placesIn,
  startAt,
  switchScreen
} from '@/shared/focus/screen-stack.ts'
import {
  type MainScreen,
  mainGroup,
  mainScreens,
  onNavBar,
  stepBack
} from '@/widgets/main/main-screens.ts'

const films: FocusGroup = {
  kind: 'row',
  name: 'films',
  children: ['a', 'b', 'c']
}
const libraries: FocusGroup = {
  kind: 'row',
  name: 'libraries',
  children: ['x', 'y']
}
const nothing: FocusGroup = { kind: 'column', name: 'nothing', children: [] }

const screens = mainScreens(false)
const onHome = mainGroup({ current: 'home', screens }, films)
const onLibrary = mainGroup({ current: 'library', screens }, libraries)

const go = (group: FocusGroup, places: Places, ...directions: Direction[]) =>
  directions.reduce((at, direction) => move(group, at, direction), places)

test('the app opens on the content, not on the nav bar', () => {
  assert.equal(focusedIn(onHome, {})?.item, 'a')
})

test('Up from the top row reaches the current screen in the bar, and Down returns to the title left', () => {
  const up = go(onLibrary, {}, 'right', 'up')
  assert.equal(focusedIn(onLibrary, up)?.item, 'library')
  assert.equal(focusedIn(onLibrary, go(onLibrary, up, 'down'))?.item, 'y')
})

test('a main screen with nothing to focus leaves focus on the bar', () => {
  const empty = mainGroup({ current: 'search', screens }, nothing)
  assert.equal(focusedIn(empty, {})?.item, 'search')
  assert.equal(focusedIn(empty, go(empty, {}, 'right'))?.item, 'settings')
})

test('focus enters the content once it has loaded', () => {
  const loading = mainGroup(
    { current: 'home', screens },
    { ...films, children: [] }
  )
  assert.equal(focusedIn(loading, {})?.item, 'home')
  assert.equal(focusedIn(onHome, {})?.item, 'a')
})

test('each main screen remembers its place while another is shown', () => {
  const home = changePlaces(startAt<MainScreen>('home'), SCREEN_LAYER, () =>
    go(onHome, {}, 'right', 'right', 'up', 'right')
  )
  const library = switchScreen(home, 'library')
  assert.equal(library.top.screen, 'library')
  const inLibrary = changePlaces(library, SCREEN_LAYER, (places) =>
    go(onLibrary, places, 'down', 'right', 'up', 'left')
  )
  const again = placesIn(switchScreen(inLibrary, 'home'), SCREEN_LAYER)
  assert.equal(focusedIn(onHome, again)?.item, 'home')
  assert.equal(focusedIn(onHome, go(onHome, again, 'down'))?.item, 'c')
})

test('Back goes from content to the bar, then to Home, then asks', () => {
  assert.equal(stepBack('library', false), 'nav-bar')
  assert.equal(stepBack('library', true), 'home')
  assert.equal(stepBack('home', false), 'nav-bar')
  assert.equal(stepBack('home', true), 'ask')
})

test('leaving Search returns to the screen it was opened from, with Search still focused', () => {
  const inFilms = go(onHome, {}, 'right')
  const back = { ...inFilms, ...onNavBar('search') }
  assert.equal(focusedIn(onHome, back)?.item, 'search')
  assert.equal(focusedIn(onHome, go(onHome, back, 'down'))?.item, 'b')
})

test('Back lands on the current screen in the bar, and keeps the place in the content', () => {
  const lookedAtSearch = go(onHome, {}, 'right', 'up', 'right', 'right', 'down')
  const back = { ...settle(onHome, lookedAtSearch), ...onNavBar('home') }
  assert.equal(focusedIn(onHome, back)?.item, 'home')
  assert.equal(focusedIn(onHome, go(onHome, back, 'down'))?.item, 'b')
})

test('Discover is in the bar only for a viewer who has it', () => {
  assert.deepEqual(mainScreens(false), [
    'home',
    'library',
    'search',
    'settings'
  ])
  assert.deepEqual(mainScreens(true), [
    'home',
    'library',
    'discover',
    'search',
    'settings'
  ])
})

test('Discover arriving in the bar leaves focus where it was', () => {
  const onSearch = go(onHome, {}, 'up', 'right', 'right')
  const later = mainGroup(
    { current: 'home', screens: mainScreens(true) },
    films
  )
  assert.equal(focusedIn(onHome, onSearch)?.item, 'search')
  assert.equal(focusedIn(later, onSearch)?.item, 'search')
})
