import { useFocusState } from './focus-context.ts'
import { type FocusGroup, focusedIn, keptIn } from './moves.ts'
import { SCREEN_LAYER, forgetPlace, placesIn } from './screen-stack.ts'

function usePlaces() {
  const { stack, changeStack } = useFocusState()
  const places = placesIn(stack, SCREEN_LAYER)
  return {
    keptIn: (group: FocusGroup) => keptIn(group, places),
    focusedIn: (group: FocusGroup) => focusedIn(group, places),
    lastIn: (groupName: string) => places[groupName]?.key ?? null,
    forgetPlace: (groupName: string) =>
      changeStack((current) => forgetPlace(current, groupName))
  }
}

export { usePlaces }
