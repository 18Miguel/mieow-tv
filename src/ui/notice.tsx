import { StyleSheet, View } from 'react-native'

import { Chip } from './chip.tsx'

interface Props {
  readonly text: string
  readonly top?: number
}

function Notice({ text, top = 60 }: Props) {
  return (
    <View style={[styles.notice, { top }]}>
      <Chip text={text} />
    </View>
  )
}

const styles = StyleSheet.create({
  notice: {
    position: 'absolute',
    right: 0,
    left: 0,
    alignItems: 'center'
  }
})

export { Notice }
