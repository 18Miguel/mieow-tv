import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  type FocusGroup,
  focusedIn,
  move,
  startingAt
} from '@/shared/focus/moves.ts'
import {
  SCREEN_LAYER,
  type ScreenStack,
  changeFrom,
  changePlaces,
  closeLayer,
  closeScreen,
  focusedLayer,
  forgetPlace,
  goBack,
  isLayerOpen,
  openLayer,
  openScreen,
  placesIn,
  replaceScreen,
  startAt
} from '@/shared/focus/screen-stack.ts'

const films: FocusGroup = {
  kind: 'row',
  name: 'films',
  children: ['a', 'b', 'c']
}
const start: ScreenStack<string> = startAt('home')

const press = (stack: ScreenStack<string>, layer: string) =>
  changePlaces(stack, layer, (places) => move(films, places, 'right'))

const focusedOn = (stack: ScreenStack<string>, layer = SCREEN_LAYER) =>
  focusedIn(films, placesIn(stack, layer))?.item

test('Back from a screen returns to the title it was opened from', () => {
  const playing = openScreen(press(start, SCREEN_LAYER), 'player')
  assert.equal(playing.top.screen, 'player')
  assert.equal(focusedOn(playing), 'a')
  const back = goBack(playing)
  assert.equal(back?.top.screen, 'home')
  assert.equal(focusedOn(back!), 'b')
})

test('Back on the first screen has nothing to close', () => {
  assert.equal(goBack(start), null)
})

test('an open layer holds focus and gives it back when it closes', () => {
  const menu = openLayer(press(start, SCREEN_LAYER), 'menu')
  assert.equal(focusedLayer(menu), 'menu')
  const moved = press(press(menu, SCREEN_LAYER), 'menu')
  assert.equal(focusedOn(moved, 'menu'), 'b')
  assert.equal(focusedOn(moved), 'b')
  const closed = goBack(moved)!
  assert.equal(focusedLayer(closed), SCREEN_LAYER)
  assert.equal(focusedOn(closed), 'b')
})

test('a list that changed under an open menu starts again from its first title', () => {
  const menu = openLayer(press(start, SCREEN_LAYER), 'menu')
  const changed = forgetPlace(menu, 'films')
  assert.equal(focusedLayer(changed), 'menu')
  assert.equal(focusedOn(goBack(changed)!), 'a')
})

test('Back closes the top layer first and the screen after it', () => {
  const stack = openLayer(
    openLayer(openScreen(start, 'player'), 'menu'),
    'submenu'
  )
  const onMenu = goBack(stack)!
  assert.equal(focusedLayer(onMenu), 'menu')
  const onPlayer = goBack(onMenu)!
  assert.equal(focusedLayer(onPlayer), SCREEN_LAYER)
  assert.equal(onPlayer.top.screen, 'player')
  assert.equal(goBack(onPlayer)?.top.screen, 'home')
})

test('a screen that ends by itself closes along with its open layers', () => {
  const stack = openLayer(
    openScreen(press(start, SCREEN_LAYER), 'player'),
    'menu'
  )
  const closed = closeScreen(stack)
  assert.equal(closed?.top.screen, 'home')
  assert.equal(focusedOn(closed!), 'b')
})

test('a layer opened again starts from its first choice', () => {
  const again = openLayer(
    goBack(press(openLayer(start, 'menu'), 'menu'))!,
    'menu'
  )
  assert.equal(focusedOn(again, 'menu'), 'a')
})

test('a menu can open at its current choice', () => {
  const menu = openLayer(start, 'menu', startingAt('films', 'c'))
  assert.equal(focusedOn(menu, 'menu'), 'c')
  assert.equal(focusedOn(press(menu, 'menu'), 'menu'), 'c')
})

test('a menu stays open under its submenu, and closing it closes both', () => {
  const stack = openLayer(openLayer(start, 'menu'), 'submenu')
  assert.equal(isLayerOpen(stack, 'menu'), true)
  const closed = closeLayer(stack, 'menu')
  assert.equal(focusedLayer(closed), SCREEN_LAYER)
  assert.equal(isLayerOpen(closed, 'menu'), false)
})

test('closing a layer that is not open changes nothing', () => {
  const stack = openLayer(start, 'menu')
  assert.equal(focusedLayer(closeLayer(stack, 'other')), 'menu')
})

test('opening a menu that is already open keeps it as it is', () => {
  const again = openLayer(press(openLayer(start, 'menu'), 'menu'), 'menu')
  assert.equal(focusedOn(again, 'menu'), 'b')
  assert.equal(focusedLayer(goBack(again)!), SCREEN_LAYER)
})

test('closing layers never closes the screen under them', () => {
  const stack = openLayer(openScreen(start, 'player'), 'menu')
  assert.equal(closeLayer(stack, SCREEN_LAYER).top.screen, 'player')
})

test('pressing OK twice before the new screen shows opens it once', () => {
  const open = (stack: ScreenStack<string>) => openScreen(stack, 'player')
  const twice = changeFrom(changeFrom(start, 'home', open), 'home', open)
  assert.equal(twice.top.screen, 'player')
  assert.equal(goBack(twice)?.top.screen, 'home')
})

test('a film chosen from the player takes its place, and Back goes Home', () => {
  const player = openLayer(
    openScreen(press(start, SCREEN_LAYER), 'player'),
    'cards'
  )
  const next = replaceScreen(player, 'next player')
  assert.equal(next.top.screen, 'next player')
  assert.equal(isLayerOpen(next, 'cards'), false)
  const back = goBack(next)!
  assert.equal(back.top.screen, 'home')
  assert.equal(focusedOn(back), 'b')
})
