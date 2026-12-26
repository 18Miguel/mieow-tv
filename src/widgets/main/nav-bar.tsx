import { StyleSheet, View } from 'react-native'

import { useStrings } from '@/shared/language/language-context.ts'
import { ChoicePill } from '@/shared/ui/choice-pill.tsx'
import { GlassBlur } from '@/shared/ui/glass-blur.tsx'
import { glassEdge } from '@/shared/ui/glass.ts'

import { type NavBarState, NAV_BAR } from './main-screens.ts'

const TOP = 40
const HEIGHT = 84
const RADIUS = HEIGHT / 2
const NAV_BAR_BOTTOM = TOP + HEIGHT
const NAV_BAR_MIDDLE = TOP + HEIGHT / 2

interface Props extends NavBarState {
  readonly isFocused: (group: string, item: string) => boolean
}

function NavBar({ current, screens, isFocused }: Props) {
  const { mainScreens } = useStrings()
  return (
    <View style={styles.place}>
      <View style={styles.bar}>
        <GlassBlur radius={RADIUS} />
        {screens.map((screen) => (
          <ChoicePill
            key={screen}
            icon={screen}
            label={mainScreens[screen]}
            isCurrent={screen === current}
            focused={isFocused(NAV_BAR, screen)}
          />
        ))}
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
  }
})

export { NAV_BAR_BOTTOM, NAV_BAR_MIDDLE, NavBar }
