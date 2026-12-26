import { StyleSheet, View } from 'react-native'

import { Chip } from './chip.tsx'

interface Props {
  readonly text: string
}

function Notice({ text }: Props) {
  return (
    <View style={styles.notice}>
      <Chip text={text} />
    </View>
  )
}

const styles = StyleSheet.create({
  notice: {
    position: 'absolute',
    top: 60,
    right: 0,
    left: 0,
    alignItems: 'center'
  }
})

export { Notice }
