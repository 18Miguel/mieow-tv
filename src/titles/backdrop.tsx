import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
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
  const { urls, isBlank, onDecoded, onFailed } = useCrossfade(url)
  const blankness = useGlide(isBlank ? 1 : 0, FADE_MS)
  return (
    <>
      {urls.map((uri) => (
        <Image
          key={uri}
          source={{ uri }}
          style={styles.whole}
          contentFit="cover"
          transition={FADE_MS}
          onLoad={() => onDecoded(uri)}
          onError={() => onFailed(uri)}
        />
      ))}
      <Animated.View
        style={[styles.whole, styles.dim, { opacity: blankness }]}
      />
      <View style={[styles.whole, styles.shade]} />
      <Animated.View style={[styles.whole, styles.dim, { opacity }]} />
    </>
  )
}

function useCrossfade(wanted: string | null) {
  const [under, setUnder] = useState<string | null>(null)
  const [decoded, setDecoded] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const url = wanted === failed ? null : wanted
  const isReady = url === null || url === decoded

  useEffect(() => () => setDecoded(null), [url])

  useEffect(() => {
    if (!isReady) return
    const faded = setTimeout(() => setUnder(url), FADE_MS)
    return () => clearTimeout(faded)
  }, [url, isReady])

  return {
    urls: [...new Set([under, url])].filter((uri) => uri !== null),
    isBlank: url === null,
    onDecoded: setDecoded,
    onFailed: setFailed
  }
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
