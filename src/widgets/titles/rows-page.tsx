import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { Backdrop } from './backdrop.tsx'
import { type Row, RowList, RowListSkeleton } from './row-list.tsx'
import { ROW_HEIGHT } from './row-scroll.ts'
import { ScrollTrack } from './scroll-track.tsx'

const ROWS_HEIGHT = 436
const GAP_ABOVE_ROWS = 28

interface Props {
  readonly backdropUrl: string | null
  readonly focusedTitle: ReactNode
  readonly isLoading: boolean
  readonly rows: readonly Row[]
  readonly currentRow: number
  readonly emptyText: string
}

function RowsPage({
  backdropUrl,
  focusedTitle,
  isLoading,
  rows,
  currentRow,
  emptyText
}: Props) {
  return (
    <>
      <Backdrop url={backdropUrl} dimmed={false} />
      <View style={styles.focusedTitle}>{focusedTitle}</View>
      <View style={styles.rows}>
        <ScrollTrack scrolledBy={currentRow * ROW_HEIGHT}>
          {isLoading ? (
            <RowListSkeleton />
          ) : (
            <RowList current={currentRow} rows={rows} />
          )}
        </ScrollTrack>
      </View>
      {!isLoading && rows.length === 0 && (
        <View style={styles.message}>
          <Text style={styles.messageText}>{emptyText}</Text>
        </View>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  focusedTitle: {
    position: 'absolute',
    bottom: ROWS_HEIGHT + GAP_ABOVE_ROWS,
    left: 80
  },
  rows: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    height: ROWS_HEIGHT,
    overflow: 'hidden'
  },
  message: {
    position: 'absolute',
    top: 0,
    right: 80,
    bottom: 0,
    left: 80,
    justifyContent: 'center'
  },
  messageText: { color: theme.text, fontSize: 32, textAlign: 'center' }
})

export { RowsPage }
