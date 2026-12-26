import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import type { Size } from '@/shared/size.ts'

import type { PosterItem } from './poster-row.tsx'
import { Poster } from './poster.tsx'

const GAP = 28
const WINDOW = 3
const LINES_AT_FIRST = 4

interface Props {
  readonly size: Size
  readonly columns: number
  readonly height: number
  readonly posters: readonly PosterItem[]
  readonly focusedIndex: number
  readonly focused?: boolean
}

function PosterGrid({
  size,
  columns,
  height,
  posters,
  focusedIndex,
  focused = true
}: Props) {
  const step = size.height + GAP
  const lines = useMemo(() => linesOf(posters, columns), [posters, columns])
  const focusedId = focused ? posters[focusedIndex]?.id : undefined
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
      initialNumToRender={LINES_AT_FIRST}
      style={{ height }}
      contentContainerStyle={{ paddingBottom: height - step }}
      data={lines}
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
        <Line
          size={size}
          posters={line}
          focusedId={
            line.some(({ id }) => id === focusedId) ? focusedId : undefined
          }
        />
      )}
    />
  )
}

interface LineProps {
  readonly size: Size
  readonly posters: readonly PosterItem[]
  readonly focusedId: string | undefined
}

const Line = memo(function Line({ size, posters, focusedId }: LineProps) {
  return (
    <View style={[styles.line, { height: size.height + GAP }]}>
      {posters.map(({ id, ...poster }) => (
        <Poster key={id} {...poster} size={size} focused={id === focusedId} />
      ))}
    </View>
  )
}, isSameLine)

function isSameLine(one: LineProps, other: LineProps): boolean {
  return (
    one.size === other.size &&
    one.focusedId === other.focusedId &&
    one.posters.length === other.posters.length &&
    one.posters.every((poster, at) => poster === other.posters[at])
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
