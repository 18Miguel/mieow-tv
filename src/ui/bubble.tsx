import { StyleSheet, View } from 'react-native'

import { Text } from './text.tsx'
import { theme } from './theme.ts'

interface Props {
  readonly text: string
}

function Bubble({ text }: Props) {
  return (
    <View style={styles.bubble}>
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  bubble: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 22,
    backgroundColor: theme.glassAlone
  },
  text: { color: theme.text, fontSize: 28, fontWeight: '700' }
})

export { Bubble }
