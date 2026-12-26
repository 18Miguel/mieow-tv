import { useTVEventHandler } from 'react-native'

import { useIsRemoteHeard } from './remote-context.ts'

type OnEvent = Parameters<typeof useTVEventHandler>[0]

function useRemoteEvents(onEvent: OnEvent) {
  const isHeard = useIsRemoteHeard()
  useTVEventHandler((event) => {
    if (isHeard) onEvent(event)
  })
}

export { useRemoteEvents }
