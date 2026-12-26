type Direction = 'up' | 'down' | 'left' | 'right'

interface Line {
  readonly kind: 'row' | 'column'
  readonly name: string
  readonly startsAt?: string | undefined
  readonly children: readonly FocusChild[]
}

interface Grid {
  readonly kind: 'grid'
  readonly name: string
  readonly columns: number
  readonly children: readonly string[]
}

type FocusGroup = Line | Grid

type FocusChild = string | FocusGroup

interface Place {
  readonly key: string
  readonly index: number
}

type Places = Readonly<Record<string, Place>>

interface Focused {
  readonly group: string
  readonly item: string
  readonly index: number
}

interface Step {
  readonly group: FocusGroup
  readonly child: FocusChild
  readonly index: number
}

const STEPS = {
  row: { left: -1, right: 1, up: 0, down: 0 },
  column: { left: 0, right: 0, up: -1, down: 1 }
} as const

function focusedIn(group: FocusGroup, places: Places): Focused | null {
  const last = pathToFocus(group, places).at(-1)
  if (!last) return null
  return { group: last.group.name, item: keyOf(last.child), index: last.index }
}

function keptIn(group: FocusGroup, places: Places): string | null {
  const step = currentStep(group, places[group.name])
  return step && keyOf(step.child)
}

function startingAt(group: string, item: string): Places {
  return { [group]: { key: item, index: 0 } }
}

function settle(group: FocusGroup, places: Places): Places {
  return pathToFocus(group, places).reduce(remember, places)
}

function move(group: FocusGroup, places: Places, direction: Direction): Places {
  const settled = settle(group, places)
  for (const step of [...pathToFocus(group, settled)].reverse()) {
    const next = neighbour(step, direction)
    if (next) return settle(group, remember(settled, next))
  }
  return settled
}

function remember(places: Places, { group, child, index }: Step): Places {
  return { ...places, [group.name]: { key: keyOf(child), index } }
}

function pathToFocus(group: FocusGroup, places: Places): readonly Step[] {
  const step = currentStep(group, places[group.name])
  if (!step) return []
  return typeof step.child === 'string'
    ? [step]
    : [step, ...pathToFocus(step.child, places)]
}

function currentStep(group: FocusGroup, place: Place | undefined): Step | null {
  if (!place) return startingStep(group)
  const last = group.children.length - 1
  const kept = group.children.findIndex((child) => keyOf(child) === place.key)
  const index = kept === -1 ? Math.min(place.index, last) : kept
  return nearestFocusable(group, index)
}

function startingStep(group: FocusGroup): Step | null {
  const start =
    group.kind === 'grid'
      ? -1
      : group.children.findIndex((child) => keyOf(child) === group.startsAt)
  return nearestFocusable(group, Math.max(0, start))
}

function neighbour({ group, index }: Step, direction: Direction): Step | null {
  if (group.kind === 'grid') return neighbourInGrid(group, index, direction)
  const by = STEPS[group.kind][direction]
  return by === 0 ? null : firstFocusable(group, index + by, by)
}

function neighbourInGrid(
  grid: Grid,
  index: number,
  direction: Direction
): Step | null {
  const next = indexInGrid(grid, index, direction)
  const child = next === null ? undefined : grid.children[next]
  return next === null || child === undefined
    ? null
    : { group: grid, child, index: next }
}

function indexInGrid(
  grid: Grid,
  index: number,
  direction: Direction
): number | null {
  const last = grid.children.length - 1
  const column = index % grid.columns
  const isOnLastLine = index - column + grid.columns > last
  switch (direction) {
    case 'left':
      return column === 0 ? null : index - 1
    case 'right':
      return column === grid.columns - 1 ? null : index + 1
    case 'up':
      return index < grid.columns ? null : index - grid.columns
    case 'down':
      return isOnLastLine ? null : Math.min(index + grid.columns, last)
  }
}

function nearestFocusable(group: FocusGroup, index: number): Step | null {
  return firstFocusable(group, index, 1) ?? firstFocusable(group, index - 1, -1)
}

function firstFocusable(
  group: FocusGroup,
  from: number,
  by: number
): Step | null {
  for (
    let index = from;
    index >= 0 && index < group.children.length;
    index += by
  ) {
    const child = group.children[index]!
    if (canFocus(child)) return { group, child, index }
  }
  return null
}

function canFocus(child: FocusChild): boolean {
  return typeof child === 'string' || child.children.some(canFocus)
}

function keyOf(child: FocusChild): string {
  return typeof child === 'string' ? child : child.name
}

export {
  focusedIn,
  keptIn,
  startingAt,
  settle,
  move,
  type Direction,
  type FocusGroup,
  type FocusChild,
  type Place,
  type Places,
  type Focused
}
