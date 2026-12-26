import { StyleSheet, View } from 'react-native'

import { glass, glassAlone } from './glass.ts'
import { Icon, type IconName } from './icon.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

interface Props {
  readonly icon: IconName
  readonly label?: string
  readonly focused: boolean
  readonly alone?: boolean
}

function Button({ icon, label, focused, alone = false }: Props) {
  return (
    <View style={[styles.ring, focused && styles.focusedRing]}>
      <View
        style={[
          styles.button,
          alone && styles.alone,
          label === undefined && styles.round,
          focused && styles.focused
        ]}
      >
        <Icon
          name={icon}
          size={30}
          color={focused ? theme.onAccent : theme.text}
        />
        {label !== undefined && (
          <Text
            style={[styles.label, focused && styles.focusedLabel]}
            numberOfLines={1}
          >
            {label}
          </Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  ring: {
    padding: 4,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.accent },
  button: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 30,
    borderRadius: 34,
    ...glass
  },
  alone: glassAlone,
  round: { width: 68, justifyContent: 'center', paddingHorizontal: 0 },
  focused: { backgroundColor: theme.accent },
  label: { color: theme.text, fontSize: 26, fontWeight: '600' },
  focusedLabel: { color: theme.onAccent }
})

export { Button }
