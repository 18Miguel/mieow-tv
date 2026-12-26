import { useEffect, useState } from 'react'
import { Animated, StyleSheet } from 'react-native'

import { useBackHandler } from '@/shared/focus/use-back-handler.ts'
import { BrandLogo } from '@/shared/ui/brand-logo.tsx'
import { theme } from '@/shared/ui/theme.ts'

const LOGO_HEIGHT = 150
const FADE_MS = 300

interface Props {
  readonly isUp: boolean
}

function LaunchCover({ isUp }: Props) {
  const [opacity] = useState(() => new Animated.Value(1))
  const [isGone, setIsGone] = useState(false)
  useBackHandler(() => isUp)

  useEffect(() => {
    if (isUp) return
    const fade = Animated.timing(opacity, {
      toValue: 0,
      duration: FADE_MS,
      useNativeDriver: true
    })
    fade.start(({ finished }) => {
      if (finished) setIsGone(true)
    })
    return () => fade.stop()
  }, [isUp, opacity])

  if (isGone) return null
  return (
    <Animated.View style={[styles.cover, { opacity }]}>
      <BrandLogo height={LOGO_HEIGHT} />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.background
  }
})

export { LaunchCover }
