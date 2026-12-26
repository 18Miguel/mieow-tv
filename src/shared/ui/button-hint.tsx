import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Bubble } from './bubble.tsx'
import { ROUND_WIDTH } from './glass-pill.tsx'
import { type ScreenEdge, hintShift } from './hint-shift.ts'

const WIDEST = 600
const GAP = 10

interface Props {
  readonly text: string
  readonly besideEdge?: ScreenEdge | undefined
}

function ButtonHint({ text, besideEdge }: Props) {
  const [width, setWidth] = useState<number | null>(null)
  const translateX = hintShift(width ?? 0, ROUND_WIDTH, besideEdge)
  return (
    <View style={styles.place}>
      <View
        style={[
          { transform: [{ translateX }] },
          width === null && styles.unmeasured
        ]}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        <Bubble text={text} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    width: WIDEST,
    marginBottom: GAP,
    marginLeft: -WIDEST / 2,
    alignItems: 'center'
  },
  unmeasured: { opacity: 0 }
})

export { ButtonHint }
