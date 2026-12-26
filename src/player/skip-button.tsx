import { StyleSheet, View } from 'react-native'

import type { SegmentKind } from '@/jellyfin/segments.ts'
import { useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'

import { CONTROLS_GAP, CONTROLS_HEIGHT } from './controls-layout.ts'

interface Props {
  readonly kind: SegmentKind
  readonly focused: boolean
}

function SkipButton({ kind, focused }: Props) {
  const strings = useStrings()
  return (
    <View style={styles.place}>
      <Button
        look="alone"
        icon="skip"
        label={strings.skip[kind]}
        focused={focused}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    position: 'absolute',
    right: 80,
    bottom: CONTROLS_HEIGHT + CONTROLS_GAP,
    marginRight: -7
  }
})

export { SkipButton }
