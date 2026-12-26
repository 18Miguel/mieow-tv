import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { ROW_HEIGHT } from './row-scroll.ts'

interface Props {
  readonly heading: string
  readonly focused: boolean
  readonly children: ReactNode
}

function HeadedRow({ heading, focused, children }: Props) {
  return (
    <View style={styles.row}>
      <Text
        style={[styles.heading, focused && styles.focusedHeading]}
        numberOfLines={1}
      >
        {heading}
      </Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { height: ROW_HEIGHT },
  heading: {
    height: 36,
    marginBottom: 10,
    color: theme.dim,
    fontSize: 28,
    fontWeight: '700'
  },
  focusedHeading: { color: theme.text }
})

export { HeadedRow }
