import type { ReactNode } from 'react'
import { Animated, StyleSheet } from 'react-native'

import { PANEL_GLIDE_MS, useGlide } from '@/shared/ui/use-glide.ts'

const HIDDEN_AT = { above: -60, below: 120 }

type Place = 'shown' | keyof typeof HIDDEN_AT

interface Props {
  readonly place: Place
  readonly children: ReactNode
}

function Slide({ place, children }: Props) {
  const isShown = place === 'shown'
  const opacity = useGlide(isShown ? 1 : 0, PANEL_GLIDE_MS)
  const translateY = useGlide(isShown ? 0 : HIDDEN_AT[place], PANEL_GLIDE_MS)
  return (
    <Animated.View
      style={[styles.slide, { opacity, transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  slide: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }
})

export { Slide, type Place }
