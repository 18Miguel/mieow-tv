import { Image } from 'expo-image'
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Size } from '@/shared/size.ts'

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
  readonly unwatched?: number | null
  readonly mark?: string | null
  readonly focused: boolean
}

const Poster = memo(function Poster({
  size,
  name,
  uri,
  playedFraction,
  watched,
  unwatched = null,
  mark = null,
  focused
}: Props) {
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
            <Icon name="tick" size={26} color={theme.onHighlight} />
          </View>
        )}
        {!watched && unwatched !== null && (
          <View style={styles.unwatched}>
            <Text style={styles.count}>{unwatched}</Text>
          </View>
        )}
        {mark !== null && (
          <View style={styles.mark}>
            <Text style={styles.markText} numberOfLines={1}>
              {mark}
            </Text>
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
})

const badge = {
  position: 'absolute',
  top: 10,
  right: 10,
  height: 40,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 20,
  backgroundColor: theme.highlight
} as const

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
  focused: { borderColor: theme.highlight },
  image: { flex: 1 },
  watched: { ...badge, width: 40 },
  unwatched: { ...badge, minWidth: 40, paddingHorizontal: 10 },
  mark: { ...badge, maxWidth: '90%', paddingHorizontal: 16 },
  markText: { color: theme.onHighlight, fontSize: 24, fontWeight: '600' },
  count: { color: theme.onHighlight, fontSize: 24, fontWeight: '700' },
  progress: { position: 'absolute', right: 14, bottom: 14, left: 14 },
  fallback: { color: theme.text, fontSize: 24, padding: 16 }
})

export { Poster }
