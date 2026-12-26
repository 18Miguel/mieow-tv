import { useEffect } from 'react'
import { BackHandler } from 'react-native'

function useBackHandler(onBack: () => boolean) {
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', onBack)
    return () => back.remove()
  }, [onBack])
}

export { useBackHandler }
