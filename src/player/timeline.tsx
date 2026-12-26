import { StyleSheet, View } from 'react-native'

import { Text } from '../ui/text.tsx'
import { theme } from '../ui/theme.ts'
import { timelineTimes } from './timeline-times.ts'

const KNOB = 24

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
        <View style={[styles.bar, focused && styles.focusedBar]}>
          <View
            style={[
              styles.played,
              focused && styles.focusedPlayed,
              { width: playedWidth }
            ]}
          />
        </View>
        {focused && <View style={[styles.knob, { left: playedWidth }]} />}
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
  line: { height: KNOB, justifyContent: 'center' },
  bar: {
    height: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden'
  },
  focusedBar: { height: 12 },
  played: { height: '100%', backgroundColor: theme.dim },
  focusedPlayed: { backgroundColor: theme.accent },
  knob: {
    position: 'absolute',
    width: KNOB,
    height: KNOB,
    marginLeft: -KNOB / 2,
    borderRadius: KNOB / 2,
    backgroundColor: theme.accent
  },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { color: theme.text, fontSize: 26 }
})
