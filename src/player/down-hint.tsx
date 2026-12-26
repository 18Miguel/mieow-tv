import { StyleSheet, View } from 'react-native'

import { Icon } from '@/ui/icon.tsx'
import { theme } from '@/ui/theme.ts'

import { CONTROLS_BOTTOM } from './controls-layout.ts'

interface Props {
  readonly opensNext: boolean
}

function DownHint({ opensNext }: Props) {
  return (
    <View style={styles.hint}>
      <Icon name="down" size={32} color={opensNext ? theme.text : theme.dim} />
    </View>
  )
}

const styles = StyleSheet.create({
  hint: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    height: CONTROLS_BOTTOM,
    alignItems: 'center',
    justifyContent: 'center'
  }
})

export { DownHint }
