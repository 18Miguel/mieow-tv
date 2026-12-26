import { useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { timelineTimes } from './timeline-times.ts'

const MARKER = { width: 6, height: 28 }
const GLIDE_MS = 160

interface Props {
  readonly seconds: number
  readonly duration: number | null
  readonly focused: boolean
}

export function Timeline({ seconds, duration, focused }: Props) {
  const { elapsed, remaining, playedFraction } = timelineTimes(
    seconds,
    duration
  )
  const [width, setWidth] = useState(0)

  return (
    <View style={styles.timeline}>
      <View
        style={styles.line}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {width > 0 && (
          <Line
            width={width}
            played={playedFraction * width}
            focused={focused}
          />
        )}
      </View>
      <View style={styles.times}>
        <Text style={styles.time}>{elapsed}</Text>
        {remaining !== null && <Text style={styles.time}>{remaining}</Text>}
      </View>
    </View>
  )
}

interface LineProps {
  readonly width: number
  readonly played: number
  readonly focused: boolean
}

function Line({ width, played, focused }: LineProps) {
  const transform = [{ translateX: useGlide(played) }]
  return (
    <>
      <View style={styles.bar}>
        <Animated.View
          style={[
            styles.played,
            focused && styles.focusedPlayed,
            { width, left: -width, transform }
          ]}
        />
      </View>
      {focused && <Animated.View style={[styles.marker, { transform }]} />}
    </>
  )
}

function useGlide(to: number): Animated.Value {
  const [value] = useState(() => new Animated.Value(to))

  useEffect(() => {
    const glide = Animated.timing(value, {
      toValue: to,
      duration: GLIDE_MS,
      useNativeDriver: true
    })
    glide.start()
    return () => glide.stop()
  }, [value, to])

  return value
}

const styles = StyleSheet.create({
  timeline: { gap: 8 },
  line: { height: MARKER.height, justifyContent: 'center' },
  bar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    overflow: 'hidden'
  },
  played: { height: '100%', backgroundColor: theme.dim },
  focusedPlayed: { backgroundColor: theme.accent },
  marker: {
    ...MARKER,
    position: 'absolute',
    left: 0,
    marginLeft: -MARKER.width / 2,
    borderRadius: MARKER.width / 2,
    backgroundColor: theme.text
  },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { color: theme.text, fontSize: 24 }
})
