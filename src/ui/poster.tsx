import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import type { Size } from '@/size.ts'

import { Icon } from './icon.tsx'
import { ProgressBar } from './progress-bar.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const RING = 5

interface Props {
  readonly size: Size
  readonly name: string
  readonly uri: string | null
  readonly playedFraction: number | null
  readonly watched: boolean
  readonly focused: boolean
}

function Poster({ size, name, uri, playedFraction, watched, focused }: Props) {
  return (
    <View style={[styles.poster, size, focused && styles.focused]}>
      <View style={styles.picture}>
        {uri ? (
          <Image source={{ uri }} style={styles.image} contentFit="cover" />
        ) : (
          <Text style={styles.fallback}>{name}</Text>
        )}
        {watched && (
          <View style={styles.watched}>
            <Icon name="tick" size={26} color={theme.onAccent} />
          </View>
        )}
        {playedFraction !== null && (
          <View style={styles.progress}>
            <ProgressBar fraction={playedFraction} />
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  poster: {
    borderRadius: theme.radius + RING,
    borderWidth: RING,
    borderColor: 'transparent'
  },
  picture: {
    flex: 1,
    borderRadius: theme.radius,
    backgroundColor: theme.surface,
    overflow: 'hidden'
  },
  focused: { borderColor: theme.accent },
  image: { flex: 1 },
  watched: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: theme.accent
  },
  progress: { position: 'absolute', right: 14, bottom: 14, left: 14 },
  fallback: { color: theme.text, fontSize: 24, padding: 16 }
})

export { Poster }
