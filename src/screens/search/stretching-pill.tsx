import { Animated, StyleSheet, View } from 'react-native'

import { theme } from '@/shared/ui/theme.ts'
import { PILL } from '@/widgets/search-parts/search-field.tsx'

const SEARCH_BUTTON_WIDTH = 200
const RADIUS = PILL.height / 2
const FULL_MIDDLE = PILL.width - PILL.height
const FIRST_MIDDLE = SEARCH_BUTTON_WIDTH - PILL.height
const LEFT_WHEN_CENTRED = (PILL.width - SEARCH_BUTTON_WIDTH) / 2

interface Props {
  readonly progress: Animated.Value
  readonly rightOfMiddle: number
}

function StretchingPill({ progress, rightOfMiddle }: Props) {
  const firstLeft = LEFT_WHEN_CENTRED + rightOfMiddle
  const firstRight = firstLeft + SEARCH_BUTTON_WIDTH - PILL.width
  const from = (first: number, last: number) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [first, last] })
  return (
    <View style={styles.pill}>
      <Animated.View
        style={[
          styles.end,
          styles.left,
          { transform: [{ translateX: from(firstLeft, 0) }] }
        ]}
      />
      <Animated.View
        style={[
          styles.middle,
          {
            transform: [
              { translateX: from(rightOfMiddle, 0) },
              { scaleX: from(FIRST_MIDDLE / FULL_MIDDLE, 1) }
            ]
          }
        ]}
      />
      <Animated.View
        style={[
          styles.end,
          styles.right,
          { transform: [{ translateX: from(firstRight, 0) }] }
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
    backgroundColor: theme.highlight
  },
  left: { left: 0 },
  right: { right: 0 },
  middle: {
    position: 'absolute',
    left: RADIUS,
    width: FULL_MIDDLE,
    height: PILL.height,
    backgroundColor: theme.highlight
  }
})

export { StretchingPill }
