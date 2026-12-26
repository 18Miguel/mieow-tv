import { BlurView } from 'expo-blur'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { glass, glassAlone, glassEdge } from './glass.ts'
import { theme } from './theme.ts'

const HEIGHT = 68
const RADIUS = HEIGHT / 2
const RING_GAP = 4
const RING_WIDTH = 3
const RING = RING_GAP + RING_WIDTH
const BLUR = { intensity: 50, tint: 'default' } as const

const SURFACES = { shaded: glass, alone: glassAlone, blurred: glassEdge }

type GlassLook = keyof typeof SURFACES

interface Props {
  readonly look: GlassLook
  readonly focused: boolean
  readonly round?: boolean
  readonly children: ReactNode
}

function GlassPill({ look, focused, round = false, children }: Props) {
  return (
    <View style={[styles.ring, focused && styles.focusedRing]}>
      <View
        style={[
          styles.pill,
          SURFACES[look],
          round && styles.round,
          focused && styles.focused
        ]}
      >
        {look === 'blurred' && !focused && (
          <BlurView {...BLUR} style={styles.blur} />
        )}
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  ring: {
    padding: RING_GAP,
    borderRadius: RADIUS + RING + 1,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.accent },
  pill: {
    height: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 30,
    borderRadius: RADIUS
  },
  round: { width: HEIGHT, justifyContent: 'center', paddingHorizontal: 0 },
  focused: { backgroundColor: theme.accent },
  blur: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADIUS,
    overflow: 'hidden'
  }
})

export { GlassPill, RING, type GlassLook }
