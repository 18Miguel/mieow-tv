import { StyleSheet, View } from 'react-native'

import { useStrings } from '@/language/language-context.ts'
import { GlassBlur } from '@/ui/glass-blur.tsx'
import { glassEdge } from '@/ui/glass.ts'
import { Icon } from '@/ui/icon.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { MAIN_SCREENS, type MainScreen, NAV_BAR } from './main-screens.ts'

const TOP = 40
const HEIGHT = 84
const RADIUS = HEIGHT / 2
const ENTRY_HEIGHT = 60
const RING_GAP = 3
const RING_WIDTH = 3
const NAV_BAR_BOTTOM = TOP + HEIGHT

interface Props {
  readonly current: MainScreen
  readonly isFocused: (group: string, item: string) => boolean
}

function NavBar({ current, isFocused }: Props) {
  const { mainScreens } = useStrings()
  return (
    <View style={styles.place}>
      <View style={styles.bar}>
        <GlassBlur radius={RADIUS} />
        {MAIN_SCREENS.map((screen) => (
          <Entry
            key={screen}
            screen={screen}
            label={mainScreens[screen]}
            isCurrent={screen === current}
            focused={isFocused(NAV_BAR, screen)}
          />
        ))}
      </View>
    </View>
  )
}

interface EntryProps {
  readonly screen: MainScreen
  readonly label: string
  readonly isCurrent: boolean
  readonly focused: boolean
}

function Entry({ screen, label, isCurrent, focused }: EntryProps) {
  const color = focused ? theme.onAccent : theme.text
  return (
    <View style={[styles.ring, focused && styles.focusedRing]}>
      <View
        style={[
          styles.entry,
          isCurrent && styles.current,
          focused && styles.focused
        ]}
      >
        <Icon name={screen} size={32} color={color} />
        <Text style={[styles.label, { color }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    position: 'absolute',
    top: TOP,
    right: 0,
    left: 0,
    alignItems: 'center'
  },
  bar: {
    height: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 5,
    borderRadius: RADIUS,
    ...glassEdge
  },
  ring: {
    padding: RING_GAP,
    borderRadius: ENTRY_HEIGHT / 2 + RING_GAP + RING_WIDTH,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.accent },
  entry: {
    height: ENTRY_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 30,
    borderRadius: ENTRY_HEIGHT / 2
  },
  current: { backgroundColor: theme.surface },
  focused: { backgroundColor: theme.accent },
  label: { fontSize: 26, fontWeight: '600' }
})

export { NAV_BAR_BOTTOM, NavBar }
