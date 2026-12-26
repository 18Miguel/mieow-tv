import { type ReactNode, useEffect, useState } from 'react'
import { Animated, View, type ViewStyle } from 'react-native'

import { theme } from './theme.ts'

const HALF_PULSE_MS = 700
const FAINT = 0.45

interface SkeletonProps {
  readonly style?: ViewStyle
  readonly children: ReactNode
}

function Skeleton({ style, children }: SkeletonProps) {
  const [opacity] = useState(() => new Animated.Value(1))

  useEffect(() => {
    const fadeTo = (toValue: number) =>
      Animated.timing(opacity, {
        toValue,
        duration: HALF_PULSE_MS,
        useNativeDriver: true
      })
    const pulse = Animated.loop(Animated.sequence([fadeTo(FAINT), fadeTo(1)]))
    pulse.start()
    return () => pulse.stop()
  }, [opacity])

  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>
}

interface BoneProps {
  readonly width: number
  readonly height: number
  readonly radius?: number
}

function Bone({ width, height, radius = theme.radius }: BoneProps) {
  return (
    <View
      style={{
        width,
        height,
        borderRadius: Math.min(radius, height / 2),
        backgroundColor: theme.surface
      }}
    />
  )
}

export { Bone, Skeleton }
