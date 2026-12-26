import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { useLayer } from '@/shared/focus/use-layer.ts'
import { Notice } from '@/shared/ui/notice.tsx'

import { CLOSE_APP, CloseAppQuestion } from './close-app-question.tsx'
import type { NavBarState } from './main-screens.ts'
import { NAV_BAR_BOTTOM, NavBar } from './nav-bar.tsx'

const NOTICE_GAP = 20

interface Props {
  readonly navigation: NavBarState
  readonly isFocused: (group: string, item: string) => boolean
  readonly notice?: string | null
  readonly children: ReactNode
}

function MainFrame({
  navigation: { current, screens },
  isFocused,
  notice = null,
  children
}: Props) {
  const question = useLayer(CLOSE_APP)
  return (
    <View style={styles.page}>
      {children}
      <NavBar current={current} screens={screens} isFocused={isFocused} />
      {notice !== null && (
        <Notice text={notice} top={NAV_BAR_BOTTOM + NOTICE_GAP} />
      )}
      {question.isOpen && <CloseAppQuestion />}
    </View>
  )
}

const styles = StyleSheet.create({ page: { flex: 1, overflow: 'hidden' } })

export { MainFrame }
