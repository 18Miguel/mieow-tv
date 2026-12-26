import { useTVEventHandler } from 'react-native'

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

const DIRECTIONS: readonly string[] = [
  'up',
  'down',
  'left',
  'right'
] satisfies Direction[]

const isDirection = (eventType: string): eventType is Direction =>
  DIRECTIONS.includes(eventType)

interface Options {
  readonly group: FocusGroup
  readonly layer?: string
  readonly onSelect: (focused: Focused) => void
}

export function useFocus({ group, layer = SCREEN_LAYER, onSelect }: Options) {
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

  useTVEventHandler(({ eventType }) => {
    if (!holdsFocus) return
    if (eventType === 'select') select()
    if (isDirection(eventType)) moveTo(eventType)
  })

  return {
    focused,
    isFocused: (groupName: string, item: string) =>
      holdsFocus && focused?.group === groupName && focused.item === item
  }
}
