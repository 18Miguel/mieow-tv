import { StyleSheet, View } from 'react-native'

import { Text } from '../ui/text.tsx'
import { theme } from '../ui/theme.ts'
import { timelineTimes } from './timeline-times.ts'

const MARKER = { width: 6, height: 28 }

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
  const playedWidth = `${playedFraction * 100}%` as const

  return (
    <View style={styles.timeline}>
      <View style={styles.line}>
        <View style={styles.bar}>
          <View
            style={[
              styles.played,
              focused && styles.focusedPlayed,
              { width: playedWidth }
            ]}
          />
        </View>
        {focused && <View style={[styles.marker, { left: playedWidth }]} />}
      </View>
      <View style={styles.times}>
        <Text style={styles.time}>{elapsed}</Text>
        {remaining !== null && <Text style={styles.time}>{remaining}</Text>}
      </View>
    </View>
  )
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
    marginLeft: -MARKER.width / 2,
    borderRadius: MARKER.width / 2,
    backgroundColor: theme.text
  },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { color: theme.text, fontSize: 24 }
})
