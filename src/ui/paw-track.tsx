import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'

import { PAW_BOX, PAW_OUTLINE, PAW_PADS } from './paw-shape.ts'
import { PAW_STEPS, ROUND_MS } from './paw-steps.ts'
import { theme } from './theme.ts'

const PAW_SIZE = 84
const STRIDE = 96
const STRADDLE = 68
const TRACK = {
  width: (PAW_STEPS.length - 1) * STRIDE + PAW_SIZE,
  height: STRADDLE + PAW_SIZE
}

const DRAWN_TILT = 29
const MIDDLE = {
  x: PAW_BOX.left + PAW_BOX.size / 2,
  y: PAW_BOX.top + PAW_BOX.size / 2
}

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
            <Paw isRight={isRight} />
          </Animated.View>
        )
      })}
    </View>
  )
}

interface PawProps {
  readonly isRight: boolean
}

function Paw({ isRight }: PawProps) {
  const { left, top, size } = PAW_BOX
  return (
    <Svg
      width={PAW_SIZE}
      height={PAW_SIZE}
      viewBox={`${left} ${top} ${size} ${size}`}
    >
      <G
        transform={`translate(${MIDDLE.x} ${MIDDLE.y}) rotate(90) scale(${isRight ? 1 : -1} 1) rotate(${-DRAWN_TILT}) translate(${-MIDDLE.x} ${-MIDDLE.y})`}
      >
        <Path
          d={PAW_OUTLINE}
          fill={theme.glassAlone}
          stroke={theme.glassEdge}
          strokeWidth={4}
        />
        {PAW_PADS.map((pad) => (
          <Path key={pad} d={pad} fill={theme.text} />
        ))}
      </G>
    </Svg>
  )
}

const styles = StyleSheet.create({ paw: { position: 'absolute' } })

export { PawTrack, TRACK }
