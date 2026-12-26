import type { Places } from './moves.ts'

const SCREEN_LAYER = 'screen'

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

type ScreenStack<Screen> = Stack<OpenScreen<Screen>>

function startAt<Screen>(screen: Screen): ScreenStack<Screen> {
  return { below: [], top: newScreen(screen) }
}

function openScreen<Screen>(
  stack: ScreenStack<Screen>,
  screen: Screen,
  places: Places = {}
): ScreenStack<Screen> {
  return push(stack, newScreen(screen, places))
}

function replaceScreen<Screen>(
  { below }: ScreenStack<Screen>,
  screen: Screen
): ScreenStack<Screen> {
  return { below, top: newScreen(screen) }
}

function switchScreen<Screen>(
  stack: ScreenStack<Screen>,
  screen: Screen
): ScreenStack<Screen> {
  return { ...stack, top: { ...stack.top, screen } }
}

function changeFrom<Screen>(
  stack: ScreenStack<Screen>,
  screen: Screen,
  change: (stack: ScreenStack<Screen>) => ScreenStack<Screen>
): ScreenStack<Screen> {
  return stack.top.screen === screen ? change(stack) : stack
}

function openLayer<Screen>(
  stack: ScreenStack<Screen>,
  name: string,
  places: Places = {}
): ScreenStack<Screen> {
  if (isLayerOpen(stack, name)) return stack
  return withLayers(stack, push(stack.top.layers, { name, places }))
}

function isLayerOpen(stack: ScreenStack<unknown>, name: string): boolean {
  return openLayers(stack).some((layer) => layer.name === name)
}

function closeLayer<Screen>(
  stack: ScreenStack<Screen>,
  name: string
): ScreenStack<Screen> {
  if (!isLayerOpen(stack, name)) return stack
  const layers = pop(stack.top.layers)
  return layers ? closeLayer(withLayers(stack, layers), name) : stack
}

function goBack<Screen>(
  stack: ScreenStack<Screen>
): ScreenStack<Screen> | null {
  const layers = pop(stack.top.layers)
  return layers ? withLayers(stack, layers) : closeScreen(stack)
}

function closeScreen<Screen>(
  stack: ScreenStack<Screen>
): ScreenStack<Screen> | null {
  return pop(stack)
}

function focusedLayer(stack: ScreenStack<unknown>): string {
  return stack.top.layers.top.name
}

function placesIn(stack: ScreenStack<unknown>, layer: string): Places {
  return openLayers(stack).find(({ name }) => name === layer)?.places ?? {}
}

function changePlaces<Screen>(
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

function forgetPlace<Screen>(
  stack: ScreenStack<Screen>,
  group: string
): ScreenStack<Screen> {
  const forget = ({ name, places }: Layer): Layer => {
    const { [group]: _forgotten, ...kept } = places
    return { name, places: kept }
  }
  const { below, top } = stack.top.layers
  return withLayers(stack, { below: below.map(forget), top: forget(top) })
}

function openLayers(stack: ScreenStack<unknown>): readonly Layer[] {
  const { below, top } = stack.top.layers
  return [...below, top]
}

function newScreen<Screen>(
  screen: Screen,
  places: Places = {}
): OpenScreen<Screen> {
  return {
    screen,
    layers: { below: [], top: { name: SCREEN_LAYER, places } }
  }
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

export {
  SCREEN_LAYER,
  startAt,
  openScreen,
  replaceScreen,
  switchScreen,
  changeFrom,
  openLayer,
  isLayerOpen,
  closeLayer,
  goBack,
  closeScreen,
  focusedLayer,
  placesIn,
  changePlaces,
  forgetPlace,
  type ScreenStack
}
