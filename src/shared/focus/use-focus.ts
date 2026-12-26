import { useFocusState } from './focus-context.ts'
import {
  type Direction,
  type FocusGroup,
  type Focused,
  type Places,
  focusedIn,
  move,
  settle
} from './moves.ts'
import { isPlayKey } from './presses.ts'
import {
  SCREEN_LAYER,
  changePlaces,
  focusedLayer,
  placesIn
} from './screen-stack.ts'
import { useHoldHandler } from './use-hold-handler.ts'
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
  readonly onHold?: ((focused: Focused) => void) | undefined
  readonly onPlay?: (focused: Focused) => void
}

function useFocus({
  group,
  layer = SCREEN_LAYER,
  onSelect,
  onHold,
  onPlay
}: Options) {
  const { stack, changeStack } = useFocusState()
  const holdsFocus = focusedLayer(stack) === layer
  const focused = focusedIn(group, placesIn(stack, layer))

  const press = (act: Options['onSelect']) => {
    if (!focused) return
    changeStack((current) =>
      changePlaces(current, layer, (places) => settle(group, places))
    )
    act(focused)
  }

  const moveTo = (direction: Direction) => {
    if (!holdsFocus) return
    changeStack((current) =>
      changePlaces(current, layer, (places) => move(group, places, direction))
    )
  }

  const startAgain = () =>
    changeStack((current) => changePlaces(current, layer, () => ({})))

  const goTo = (places: Places) =>
    changeStack((current) =>
      changePlaces(current, layer, (kept) => ({ ...kept, ...places }))
    )

  usePressHandler((key) => {
    if (!holdsFocus) return
    if (key === 'select' && !onHold) press(onSelect)
    if (onPlay && isPlayKey(key)) press(onPlay)
    if (isDirection(key)) moveTo(key)
  })

  useHoldHandler('select', {
    onPress: () => {
      if (holdsFocus && onHold) press(onSelect)
    },
    onHold: () => {
      if (holdsFocus && onHold) press(onHold)
    }
  })

  return {
    focused,
    moveTo,
    startAgain,
    goTo,
    holdsFocus,
    isFocused: (groupName: string, item: string) =>
      holdsFocus && focused?.group === groupName && focused.item === item
  }
}

export { useFocus }
