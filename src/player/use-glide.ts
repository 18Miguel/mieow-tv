import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

const GLIDE_MS = 160
const PANEL_GLIDE_MS = 280

function useGlide(to: number, milliseconds = GLIDE_MS): Animated.Value {
  const [value] = useState(() => new Animated.Value(to))

  useEffect(() => {
    const glide = Animated.timing(value, {
      toValue: to,
      duration: milliseconds,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true
    })
    glide.start()
    return () => glide.stop()
  }, [value, to, milliseconds])

  return value
}

export { PANEL_GLIDE_MS, useGlide }
