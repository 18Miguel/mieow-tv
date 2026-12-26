import { StyleSheet, View } from 'react-native'

import { Icon } from './icon.tsx'
import { theme } from './theme.ts'

interface Props {
  readonly height: number
  readonly opensNext: boolean
}

function DownHint({ height, opensNext }: Props) {
  return (
    <View style={[styles.hint, { height }]}>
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
    alignItems: 'center',
    justifyContent: 'center'
  }
})

export { DownHint }
