import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { Text } from './text.tsx'
import { theme } from './theme.ts'

const POSTER = { width: 240, height: 360 }
const GAP = 28
const STEP = POSTER.width + GAP

interface Poster {
  readonly id: string
  readonly name: string
  readonly uri: string | null
}

interface Props {
  readonly posters: readonly Poster[]
  readonly index: number
  readonly isFocused: (id: string) => boolean
}

const firstVisible = (index: number) => Math.max(0, index - 1)

function PosterRow({ posters, index, isFocused }: Props) {
  const list = useRef<FlatList<Poster>>(null)
  const [firstIndex] = useState(() => firstVisible(index))
  const scrolledTo = useRef(index)

  useEffect(() => {
    if (scrolledTo.current === index) return
    scrolledTo.current = index
    list.current?.scrollToOffset({
      offset: firstVisible(index) * STEP,
      animated: true
    })
  }, [index])

  return (
    <FlatList
      ref={list}
      horizontal
      data={posters}
      extraData={isFocused}
      initialScrollIndex={firstIndex}
      keyExtractor={({ id }) => id}
      getItemLayout={(_, at) => ({
        length: STEP,
        offset: STEP * at,
        index: at
      })}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item: { id, name, uri } }) => (
        <View style={[styles.poster, isFocused(id) && styles.focused]}>
          {uri ? (
            <Image source={{ uri }} style={styles.image} contentFit="cover" />
          ) : (
            <Text style={styles.fallback}>{name}</Text>
          )}
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  poster: {
    ...POSTER,
    marginRight: GAP,
    borderRadius: theme.radius,
    borderWidth: 5,
    borderColor: 'transparent',
    backgroundColor: theme.surface,
    overflow: 'hidden'
  },
  focused: { borderColor: theme.accent },
  image: { flex: 1 },
  fallback: { color: theme.text, fontSize: 24, padding: 16 }
})

export { POSTER, PosterRow, type Poster }
