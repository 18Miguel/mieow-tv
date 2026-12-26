import { StyleSheet, View } from 'react-native'

import type { Size } from '@/shared/size.ts'

import { Poster } from './poster.tsx'
import { ScrollingRow } from './scrolling-row.tsx'

const POSTER_GAP = 28

interface PosterItem {
  readonly id: string
  readonly name: string
  readonly uri: string | null
  readonly playedFraction: number | null
  readonly watched: boolean
  readonly unwatched: number | null
}

interface Props {
  readonly size: Size
  readonly posters: readonly PosterItem[]
  readonly current: string | null
  readonly isFocused: (id: string) => boolean
}

function PosterRow({ size, posters, current, isFocused }: Props) {
  return (
    <ScrollingRow
      items={posters}
      step={size.width + POSTER_GAP}
      current={current}
      keyOf={({ id }) => id}
      renderItem={({ id, name, uri, playedFraction, watched, unwatched }) => (
        <View style={styles.space}>
          <Poster
            size={size}
            name={name}
            uri={uri}
            playedFraction={playedFraction}
            watched={watched}
            unwatched={unwatched}
            focused={isFocused(id)}
          />
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({ space: { marginRight: POSTER_GAP } })

export { PosterRow, type PosterItem }
