import { useTVEventHandler } from 'react-native'

import { pressFrom } from './presses.ts'

function usePressHandler(onPress: (key: string) => void) {
  useTVEventHandler((event) => {
    const key = pressFrom(event)
    if (key !== null) onPress(key)
  })
}

export { usePressHandler }
