import { useEffect, useRef, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import type { Size } from '@/size.ts'

import type { PosterItem } from './poster-row.tsx'
import { Poster } from './poster.tsx'

const GAP = 28
const WINDOW = 3

interface Props {
  readonly size: Size
  readonly columns: number
  readonly height: number
  readonly posters: readonly PosterItem[]
  readonly focusedIndex: number
}

function PosterGrid({ size, columns, height, posters, focusedIndex }: Props) {
  const step = size.height + GAP
  const focusedId = posters[focusedIndex]?.id
  const focusedLine = Math.floor(focusedIndex / columns)
  const list = useRef<FlatList<readonly PosterItem[]>>(null)
  const [firstLine] = useState(focusedLine)
  const scrolledTo = useRef(focusedLine)

  useEffect(() => {
    if (scrolledTo.current === focusedLine) return
    scrolledTo.current = focusedLine
    list.current?.scrollToOffset({ offset: focusedLine * step, animated: true })
  }, [focusedLine, step])

  return (
    <FlatList
      ref={list}
      windowSize={WINDOW}
      style={{ height }}
      contentContainerStyle={{ paddingBottom: height - step }}
      data={linesOf(posters, columns)}
      extraData={focusedId}
      initialScrollIndex={firstLine}
      keyExtractor={(line) => line[0]!.id}
      getItemLayout={(_, at) => ({
        length: step,
        offset: step * at,
        index: at
      })}
      showsVerticalScrollIndicator={false}
      renderItem={({ item: line }) => (
        <View style={[styles.line, { height: step }]}>
          {line.map(({ id, ...poster }) => (
            <Poster
              key={id}
              {...poster}
              size={size}
              focused={id === focusedId}
            />
          ))}
        </View>
      )}
    />
  )
}

function linesOf(
  posters: readonly PosterItem[],
  columns: number
): (readonly PosterItem[])[] {
  return Array.from({ length: Math.ceil(posters.length / columns) }, (_, at) =>
    posters.slice(at * columns, (at + 1) * columns)
  )
}

const styles = StyleSheet.create({ line: { flexDirection: 'row', gap: GAP } })

export { PosterGrid, GAP as GRID_GAP }
