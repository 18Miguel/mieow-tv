import { StyleSheet, View } from 'react-native'

import { theme } from './theme.ts'

interface Props {
  readonly fraction: number
}

function ProgressBar({ fraction }: Props) {
  return (
    <View style={styles.bar}>
      <View style={[styles.played, { width: `${fraction * 100}%` }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    overflow: 'hidden'
  },
  played: { height: '100%', backgroundColor: theme.highlight }
})

export { ProgressBar }
