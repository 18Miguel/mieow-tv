import { Image } from 'expo-image'
import { Animated, StyleSheet, View } from 'react-native'

import { theme } from '@/ui/theme.ts'
import { PANEL_GLIDE_MS, useGlide } from '@/ui/use-glide.ts'

const BACKDROP_HEIGHT = 1080
const FADE_MS = 300
const DIMNESS = 0.7

interface Props {
  readonly url: string | null
  readonly dimmed: boolean
}

function Backdrop({ url, dimmed }: Props) {
  const opacity = useGlide(dimmed ? DIMNESS : 0, PANEL_GLIDE_MS)
  return (
    <>
      {url !== null && (
        <Image
          source={{ uri: url }}
          style={styles.whole}
          contentFit="cover"
          transition={FADE_MS}
        />
      )}
      <View style={[styles.whole, styles.shade]} />
      <Animated.View style={[styles.whole, styles.dim, { opacity }]} />
    </>
  )
}

const styles = StyleSheet.create({
  whole: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  dim: { backgroundColor: theme.background },
  shade: {
    experimental_backgroundImage:
      'linear-gradient(to right, rgba(0, 0, 0, 0.8) 20%, transparent 85%), linear-gradient(to top, rgba(0, 0, 0, 0.8) 10%, transparent 70%)'
  }
})

export { Backdrop, BACKDROP_HEIGHT }
