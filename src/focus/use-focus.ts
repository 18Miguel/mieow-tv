import { useFocusState } from './focus-context.ts'
import {
  type Direction,
  type FocusGroup,
  type Focused,
  focusedIn,
  move,
  settle
} from './moves.ts'
import {
  SCREEN_LAYER,
  changePlaces,
  focusedLayer,
  placesIn
} from './screen-stack.ts'
import { usePressHandler } from './use-press-handler.ts'

const DIRECTIONS: readonly string[] = [
  'up',
  'down',
  'left',
  'right'
] satisfies Direction[]

const isDirection = (key: string): key is Direction => DIRECTIONS.includes(key)

interface Options {
  readonly group: FocusGroup
  readonly layer?: string
  readonly onSelect: (focused: Focused) => void
}

function useFocus({ group, layer = SCREEN_LAYER, onSelect }: Options) {
  const { stack, changeStack } = useFocusState()
  const holdsFocus = focusedLayer(stack) === layer
  const focused = focusedIn(group, placesIn(stack, layer))

  const select = () => {
    if (!focused) return
    changeStack((current) =>
      changePlaces(current, layer, (places) => settle(group, places))
    )
    onSelect(focused)
  }

  const moveTo = (direction: Direction) =>
    changeStack((current) =>
      changePlaces(current, layer, (places) => move(group, places, direction))
    )

  usePressHandler((key) => {
    if (!holdsFocus) return
    if (key === 'select') select()
    if (isDirection(key)) moveTo(key)
  })

  return {
    focused,
    moveTo,
    isFocused: (groupName: string, item: string) =>
      holdsFocus && focused?.group === groupName && focused.item === item
  }
}

export { useFocus }
