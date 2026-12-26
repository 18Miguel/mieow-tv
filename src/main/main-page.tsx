import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { useLayer } from '@/focus/use-layer.ts'

import { CLOSE_APP, CloseAppQuestion } from './close-app-question.tsx'
import type { MainScreen } from './main-screens.ts'
import { NavBar } from './nav-bar.tsx'

interface Props {
  readonly current: MainScreen
  readonly isFocused: (group: string, item: string) => boolean
  readonly children: ReactNode
}

function MainPage({ current, isFocused, children }: Props) {
  const question = useLayer(CLOSE_APP)
  return (
    <View style={styles.page}>
      {children}
      <NavBar current={current} isFocused={isFocused} />
      {question.isOpen && <CloseAppQuestion />}
    </View>
  )
}

const styles = StyleSheet.create({ page: { flex: 1, overflow: 'hidden' } })

export { MainPage }
