import { pressFrom } from './presses.ts'
import { useRemoteEvents } from './use-remote-events.ts'

function usePressHandler(onPress: (key: string) => void) {
  useRemoteEvents((event) => {
    const key = pressFrom(event)
    if (key !== null) onPress(key)
  })
}

export { usePressHandler }
