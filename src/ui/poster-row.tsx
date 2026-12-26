import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import type { Progress } from '@/jellyfin/progress.ts'
import type { Size } from '@/size.ts'

import { ProgressBar } from './progress-bar.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const GAP = 28
const RING = 5

interface Poster {
  readonly id: string
  readonly name: string
  readonly uri: string | null
  readonly progress: Progress | null
}

interface Props {
  readonly size: Size
  readonly posters: readonly Poster[]
  readonly index: number | null
  readonly isFocused: (id: string) => boolean
}

const firstVisible = (index: number) => Math.max(0, index - 1)

function PosterRow({ size, posters, index, isFocused }: Props) {
  const step = size.width + GAP
  const list = useRef<FlatList<Poster>>(null)
  const [firstIndex] = useState(() => firstVisible(index ?? 0))
  const scrolledTo = useRef(index ?? 0)

  useEffect(() => {
    if (index === null || scrolledTo.current === index) return
    scrolledTo.current = index
    list.current?.scrollToOffset({
      offset: firstVisible(index) * step,
      animated: true
    })
  }, [index, step])

  return (
    <FlatList
      ref={list}
      horizontal
      data={posters}
      extraData={isFocused}
      initialScrollIndex={firstIndex}
      keyExtractor={({ id }) => id}
      getItemLayout={(_, at) => ({
        length: step,
        offset: step * at,
        index: at
      })}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item: { id, name, uri, progress } }) => (
        <View style={[styles.poster, size, isFocused(id) && styles.focused]}>
          <View style={styles.picture}>
            {uri ? (
              <Image source={{ uri }} style={styles.image} contentFit="cover" />
            ) : (
              <Text style={styles.fallback}>{name}</Text>
            )}
            {progress && (
              <View style={styles.progress}>
                <ProgressBar fraction={progress.fraction} />
              </View>
            )}
          </View>
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  poster: {
    marginRight: GAP,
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
  progress: { position: 'absolute', right: 14, bottom: 14, left: 14 },
  fallback: { color: theme.text, fontSize: 24, padding: 16 }
})

export { PosterRow, type Poster }
