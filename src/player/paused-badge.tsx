import { StyleSheet, View } from 'react-native'

import { StateDisc } from './state-disc.tsx'

function PausedBadge() {
  return (
    <View style={styles.corner}>
      <StateDisc state="pause" size={64} />
    </View>
  )
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', top: 52, right: 80 }
})

export { PausedBadge }
