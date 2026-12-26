import { Animated, StyleSheet, View } from 'react-native'

import { theme } from '@/ui/theme.ts'

import { PILL } from './search-field.tsx'

const SEARCH_BUTTON = { width: 200, rightOfMiddle: 92 }
const RADIUS = PILL.height / 2
const FULL_MIDDLE = PILL.width - PILL.height
const FIRST_MIDDLE = SEARCH_BUTTON.width - PILL.height
const FIRST_LEFT =
  PILL.width / 2 + SEARCH_BUTTON.rightOfMiddle - SEARCH_BUTTON.width / 2
const FIRST_RIGHT = FIRST_LEFT + SEARCH_BUTTON.width - PILL.width

interface Props {
  readonly progress: Animated.Value
}

function StretchingPill({ progress }: Props) {
  const from = (first: number, last: number) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [first, last] })
  return (
    <View style={styles.pill}>
      <Animated.View
        style={[
          styles.end,
          styles.left,
          { transform: [{ translateX: from(FIRST_LEFT, 0) }] }
        ]}
      />
      <Animated.View
        style={[
          styles.middle,
          {
            transform: [
              { translateX: from(SEARCH_BUTTON.rightOfMiddle, 0) },
              { scaleX: from(FIRST_MIDDLE / FULL_MIDDLE, 1) }
            ]
          }
        ]}
      />
      <Animated.View
        style={[
          styles.end,
          styles.right,
          { transform: [{ translateX: from(FIRST_RIGHT, 0) }] }
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  pill: PILL,
  end: {
    position: 'absolute',
    width: PILL.height,
    height: PILL.height,
    borderRadius: RADIUS,
    backgroundColor: theme.accent
  },
  left: { left: 0 },
  right: { right: 0 },
  middle: {
    position: 'absolute',
    left: RADIUS,
    width: FULL_MIDDLE,
    height: PILL.height,
    backgroundColor: theme.accent
  }
})

export { StretchingPill }
