import { StyleSheet, View } from 'react-native'

import { Icon, type IconName } from './icon.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const HEIGHT = 60
const RING_GAP = 3
const RING_WIDTH = 3
const CHOICE_RING = RING_GAP + RING_WIDTH

interface Props {
  readonly icon?: IconName
  readonly label: string
  readonly isCurrent: boolean
  readonly focused: boolean
}

function ChoicePill({ icon, label, isCurrent, focused }: Props) {
  const color = focused ? theme.onHighlight : theme.text
  return (
    <View style={[styles.ring, focused && styles.focusedRing]}>
      <View
        style={[
          styles.pill,
          isCurrent && styles.current,
          focused && styles.focused
        ]}
      >
        {icon && <Icon name={icon} size={32} color={color} />}
        <Text style={[styles.label, { color }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  ring: {
    flexShrink: 1,
    padding: RING_GAP,
    borderRadius: HEIGHT / 2 + CHOICE_RING,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.highlight },
  pill: {
    height: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 30,
    borderRadius: HEIGHT / 2
  },
  current: { backgroundColor: theme.surface },
  focused: { backgroundColor: theme.highlight },
  label: { flexShrink: 1, fontSize: 26, fontWeight: '600' }
})

export { CHOICE_RING, ChoicePill }
