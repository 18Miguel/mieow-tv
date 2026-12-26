import { useEffect } from 'react'
import { BackHandler } from 'react-native'

import { useIsRemoteHeard } from './remote-context.ts'

function useBackHandler(onBack: () => boolean) {
  const isHeard = useIsRemoteHeard()
  useEffect(() => {
    if (!isHeard) return
    const back = BackHandler.addEventListener('hardwareBackPress', onBack)
    return () => back.remove()
  }, [isHeard, onBack])
}

export { useBackHandler }
