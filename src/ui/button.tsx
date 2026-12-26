import { StyleSheet, View } from 'react-native'

import { Text } from './text.tsx'
import { theme } from './theme.ts'

export function Button({
  label,
  focused
}: {
  label: string
  focused: boolean
}) {
  return (
    <View style={[styles.button, focused && styles.focused]}>
      <Text
        style={[styles.label, focused && styles.focusedLabel]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: theme.radius,
    backgroundColor: theme.surface
  },
  focused: { backgroundColor: theme.accent },
  label: { color: theme.text, fontSize: 28 },
  focusedLabel: { color: theme.onAccent }
})
