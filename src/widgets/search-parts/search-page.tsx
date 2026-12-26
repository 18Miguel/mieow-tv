import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { Notice } from '@/shared/ui/notice.tsx'
import { NAV_BAR_BOTTOM } from '@/widgets/main/nav-bar.tsx'

const RESULTS_TOP = NAV_BAR_BOTTOM + 48
const NOTICE_TOP = NAV_BAR_BOTTOM + 20

interface Props {
  readonly field: ReactNode
  readonly notice: string | null
  readonly children: ReactNode
}

function SearchPage({ field, notice, children }: Props) {
  return (
    <View style={styles.page}>
      {field}
      <View style={styles.results}>{children}</View>
      {notice !== null && <Notice text={notice} top={NOTICE_TOP} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  results: {
    position: 'absolute',
    top: RESULTS_TOP,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden'
  }
})

export { SearchPage }
