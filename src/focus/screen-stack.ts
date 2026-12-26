import type { Places } from './moves.ts'

export const SCREEN_LAYER = 'screen'

interface Stack<Entry> {
  readonly below: readonly Entry[]
  readonly top: Entry
}

interface Layer {
  readonly name: string
  readonly places: Places
}

interface OpenScreen<Screen> {
  readonly screen: Screen
  readonly layers: Stack<Layer>
}

export type ScreenStack<Screen> = Stack<OpenScreen<Screen>>

export function startAt<Screen>(screen: Screen): ScreenStack<Screen> {
  return { below: [], top: newScreen(screen) }
}

export function openScreen<Screen>(
  stack: ScreenStack<Screen>,
  screen: Screen
): ScreenStack<Screen> {
  return push(stack, newScreen(screen))
}

export function changeFrom<Screen>(
  stack: ScreenStack<Screen>,
  screen: Screen,
  change: (stack: ScreenStack<Screen>) => ScreenStack<Screen>
): ScreenStack<Screen> {
  return stack.top.screen === screen ? change(stack) : stack
}

export function openLayer<Screen>(
  stack: ScreenStack<Screen>,
  name: string
): ScreenStack<Screen> {
  if (isLayerOpen(stack, name)) return stack
  return withLayers(stack, push(stack.top.layers, newLayer(name)))
}

export function isLayerOpen(
  stack: ScreenStack<unknown>,
  name: string
): boolean {
  return openLayers(stack).some((layer) => layer.name === name)
}

export function closeLayer<Screen>(
  stack: ScreenStack<Screen>,
  name: string
): ScreenStack<Screen> {
  if (!isLayerOpen(stack, name)) return stack
  const layers = pop(stack.top.layers)
  return layers ? closeLayer(withLayers(stack, layers), name) : stack
}

export function goBack<Screen>(
  stack: ScreenStack<Screen>
): ScreenStack<Screen> | null {
  const layers = pop(stack.top.layers)
  return layers ? withLayers(stack, layers) : closeScreen(stack)
}

export function closeScreen<Screen>(
  stack: ScreenStack<Screen>
): ScreenStack<Screen> | null {
  return pop(stack)
}

export function focusedLayer(stack: ScreenStack<unknown>): string {
  return stack.top.layers.top.name
}

export function placesIn(stack: ScreenStack<unknown>, layer: string): Places {
  return openLayers(stack).find(({ name }) => name === layer)?.places ?? {}
}

export function changePlaces<Screen>(
  stack: ScreenStack<Screen>,
  layer: string,
  change: (places: Places) => Places
): ScreenStack<Screen> {
  if (focusedLayer(stack) !== layer) return stack
  const { below, top } = stack.top.layers
  return withLayers(stack, {
    below,
    top: { ...top, places: change(top.places) }
  })
}

function openLayers(stack: ScreenStack<unknown>): readonly Layer[] {
  const { below, top } = stack.top.layers
  return [...below, top]
}

function newScreen<Screen>(screen: Screen): OpenScreen<Screen> {
  return { screen, layers: { below: [], top: newLayer(SCREEN_LAYER) } }
}

function newLayer(name: string): Layer {
  return { name, places: {} }
}

function withLayers<Screen>(
  stack: ScreenStack<Screen>,
  layers: Stack<Layer>
): ScreenStack<Screen> {
  return { ...stack, top: { ...stack.top, layers } }
}

function push<Entry>({ below, top }: Stack<Entry>, entry: Entry): Stack<Entry> {
  return { below: [...below, top], top: entry }
}

function pop<Entry>({ below }: Stack<Entry>): Stack<Entry> | null {
  const top = below.at(-1)
  return top === undefined ? null : { below: below.slice(0, -1), top }
}
