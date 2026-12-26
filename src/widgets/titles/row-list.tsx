import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { SkeletonRow } from '@/shared/ui/skeleton-row.tsx'

import { CARD_GAP, CARD_PICTURE } from './card-size.ts'
import { ROW_HEIGHT, isNearFocus } from './row-scroll.ts'

const SKELETON_ROWS = ['first', 'second', 'third']
const SKELETON_CARDS = 5

interface Row {
  readonly name: string
  readonly content: ReactNode
}

interface Props {
  readonly rows: readonly Row[]
  readonly current: number
}

function RowList({ rows, current }: Props) {
  return (
    <View style={[styles.list, { height: rows.length * ROW_HEIGHT }]}>
      {rows.map(
        ({ name, content }, at) =>
          isNearFocus(at, current) && (
            <View key={name} style={[styles.row, { top: at * ROW_HEIGHT }]}>
              {content}
            </View>
          )
      )}
    </View>
  )
}

function RowListSkeleton() {
  return (
    <View style={styles.list}>
      {SKELETON_ROWS.map((row) => (
        <View key={row} style={styles.rowToCome}>
          <SkeletonRow
            size={CARD_PICTURE}
            gap={CARD_GAP}
            count={SKELETON_CARDS}
          />
        </View>
      ))}
    </View>
  )
}

const LAST_SKELETON_ROW = SKELETON_ROWS.length - 1

const styles = StyleSheet.create({
  list: { marginHorizontal: 80 },
  row: { position: 'absolute', right: 0, left: 0 },
  rowToCome: { height: ROW_HEIGHT, paddingTop: 46 }
})

export { LAST_SKELETON_ROW, RowList, RowListSkeleton, type Row }
