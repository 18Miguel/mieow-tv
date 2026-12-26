import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { G } from 'react-native-svg'

import { PAW_MIDDLE } from './brand-shapes.ts'
import { PAW_STEPS, ROUND_MS } from './paw-steps.ts'
import { Paw } from './paw.tsx'
import { theme } from './theme.ts'

const PAW_SIZE = 84
const STRIDE = 96
const STRADDLE = 68
const TRACK = {
  width: (PAW_STEPS.length - 1) * STRIDE + PAW_SIZE,
  height: STRADDLE + PAW_SIZE
}

const PAW_BOX = 100

function PawTrack() {
  const [progress] = useState(() => new Animated.Value(0))

  useEffect(() => {
    const walking = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: ROUND_MS,
        easing: Easing.linear,
        useNativeDriver: true
      })
    )
    walking.start()
    return () => walking.stop()
  }, [progress])

  return (
    <View style={TRACK}>
      {PAW_STEPS.map(({ at, opacity }, paw) => {
        const isRight = paw % 2 === 1
        return (
          <Animated.View
            key={paw}
            style={[
              styles.paw,
              {
                left: paw * STRIDE,
                top: isRight ? STRADDLE : 0,
                opacity: progress.interpolate({
                  inputRange: at,
                  outputRange: opacity
                })
              }
            ]}
          >
            <PawPrint />
          </Animated.View>
        )
      })}
    </View>
  )
}

function PawPrint() {
  const { x, y } = PAW_MIDDLE
  return (
    <Svg
      width={PAW_SIZE}
      height={PAW_SIZE}
      viewBox={`${x - PAW_BOX / 2} ${y - PAW_BOX / 2} ${PAW_BOX} ${PAW_BOX}`}
    >
      <G transform={`rotate(90 ${x} ${y})`}>
        <Paw color={theme.text} />
      </G>
    </Svg>
  )
}

const styles = StyleSheet.create({ paw: { position: 'absolute' } })

export { PawTrack, TRACK }
