import type { ReactNode } from 'react'
import { Animated, StyleSheet } from 'react-native'

import { PANEL_GLIDE_MS, useGlide } from '@/shared/ui/use-glide.ts'

interface Props {
  readonly scrolledBy: number
  readonly children: ReactNode
}

function ScrollTrack({ scrolledBy, children }: Props) {
  const translateY = useGlide(-scrolledBy, PANEL_GLIDE_MS)
  return (
    <Animated.View style={[styles.track, { transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  track: { position: 'absolute', top: 0, right: 0, left: 0 }
})

export { ScrollTrack }
