import { useFocusState } from './focus-context.ts'
import { type FocusGroup, keptIn } from './moves.ts'
import { SCREEN_LAYER, placesIn } from './screen-stack.ts'

function usePlaces() {
  const { stack } = useFocusState()
  const places = placesIn(stack, SCREEN_LAYER)
  return {
    keptIn: (group: FocusGroup) => keptIn(group, places),
    lastIn: (groupName: string) => places[groupName]?.key ?? null
  }
}

export { usePlaces }
