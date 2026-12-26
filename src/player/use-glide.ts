import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

const GLIDE_MS = 160

function useGlide(to: number): Animated.Value {
  const [value] = useState(() => new Animated.Value(to))

  useEffect(() => {
    const glide = Animated.timing(value, {
      toValue: to,
      duration: GLIDE_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true
    })
    glide.start()
    return () => glide.stop()
  }, [value, to])

  return value
}

export { useGlide }
