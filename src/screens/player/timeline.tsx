import { useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import type { Trickplay } from '@/shared/jellyfin/trickplay.ts'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { useGlide } from '@/shared/ui/use-glide.ts'

import { ScrubPreview } from './scrub-preview.tsx'
import type { Scrub } from './scrub.ts'
import { timelineTimes } from './timeline-times.ts'

const MARKER = { width: 6, height: 28 }

interface Props {
  readonly seconds: number
  readonly duration: number | null
  readonly focused: boolean
  readonly showsRemaining: boolean
  readonly scrub: Scrub | null
  readonly trickplay: Trickplay | null
}

function Timeline({
  seconds,
  duration,
  focused,
  showsRemaining,
  scrub,
  trickplay
}: Props) {
  const { elapsed, remaining, playedFraction } = timelineTimes(
    seconds,
    duration
  )
  const markerFraction = scrub
    ? timelineTimes(scrub.target, duration).playedFraction
    : playedFraction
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
            marker={markerFraction * width}
            focused={focused}
          />
        )}
        {width > 0 && scrub && (
          <ScrubPreview
            scrub={scrub}
            trickplay={trickplay}
            marker={markerFraction * width}
            timelineWidth={width}
          />
        )}
      </View>
      <View style={styles.times}>
        <Text style={styles.time}>{elapsed}</Text>
        {showsRemaining && remaining !== null && (
          <Text style={styles.time}>{remaining}</Text>
        )}
      </View>
    </View>
  )
}

interface LineProps {
  readonly width: number
  readonly played: number
  readonly marker: number
  readonly focused: boolean
}

function Line({ width, played, marker, focused }: LineProps) {
  const playedTo = [{ translateX: useGlide(played) }]
  const markerAt = [{ translateX: useGlide(marker) }]
  return (
    <>
      <View style={styles.bar}>
        <Animated.View
          style={[
            styles.played,
            focused && styles.focusedPlayed,
            { width, left: -width, transform: playedTo }
          ]}
        />
      </View>
      {focused && (
        <Animated.View style={[styles.marker, { transform: markerAt }]} />
      )}
    </>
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
  focusedPlayed: { backgroundColor: theme.highlight },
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

export { Timeline }
