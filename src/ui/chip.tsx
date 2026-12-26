import { StyleSheet, View } from 'react-native'

import { Text } from './text.tsx'
import { theme } from './theme.ts'

export function Chip({ text }: { readonly text: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.text}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    maxWidth: 1200,
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    backgroundColor: theme.glassOverVideo
  },
  text: { color: theme.text, fontSize: 26, textAlign: 'center' }
})
