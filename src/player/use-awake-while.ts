import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useEffect, useId } from 'react'

export function useAwakeWhile(active: boolean) {
  const tag = useId()

  useEffect(() => {
    if (!active) return
    void activateKeepAwakeAsync(tag)
    return () => void deactivateKeepAwake(tag)
  }, [active, tag])
}
