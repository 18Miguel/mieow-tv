import { Animated, StyleSheet } from 'react-native'

import { theme } from '@/shared/ui/theme.ts'
import { PANEL_GLIDE_MS, useGlide } from '@/shared/ui/use-glide.ts'

import { TALLEST_CONTROLS } from './controls-layout.ts'

const FADE_HEIGHT = 140
const SHADE_HEIGHT = TALLEST_CONTROLS + FADE_HEIGHT
const SOLID_PERCENT = Math.round((TALLEST_CONTROLS / SHADE_HEIGHT) * 100)

interface Props {
  readonly controlsHeight: number
  readonly showsTitle: boolean
}

function ControlsShade({ controlsHeight, showsTitle }: Props) {
  const opacity = useGlide(showsTitle ? 1 : 0, PANEL_GLIDE_MS)
  const translateY = useGlide(TALLEST_CONTROLS - controlsHeight, PANEL_GLIDE_MS)
  return (
    <>
      <Animated.View style={[styles.shade, styles.top, { opacity }]} />
      <Animated.View
        style={[styles.shade, styles.bottom, { transform: [{ translateY }] }]}
      />
    </>
  )
}

const styles = StyleSheet.create({
  shade: { position: 'absolute', right: 0, left: 0 },
  top: {
    top: 0,
    height: 220,
    experimental_backgroundImage: `linear-gradient(to bottom, ${theme.playerShade} 40%, transparent)`
  },
  bottom: {
    bottom: 0,
    height: SHADE_HEIGHT,
    experimental_backgroundImage: `linear-gradient(to top, ${theme.playerShade} ${SOLID_PERCENT}%, transparent)`
  }
})

export { ControlsShade }
