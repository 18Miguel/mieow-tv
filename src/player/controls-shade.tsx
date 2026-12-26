import { StyleSheet, View } from 'react-native'

export function ControlsShade() {
  return (
    <>
      <View style={[styles.shade, styles.top]} />
      <View style={[styles.shade, styles.bottom]} />
    </>
  )
}

const styles = StyleSheet.create({
  shade: { position: 'absolute', right: 0, left: 0 },
  top: {
    top: 0,
    height: 220,
    experimental_backgroundImage:
      'linear-gradient(to bottom, rgba(0, 0, 0, 0.8) 40%, transparent)'
  },
  bottom: {
    bottom: 0,
    height: 380,
    experimental_backgroundImage:
      'linear-gradient(to top, rgba(0, 0, 0, 0.8) 55%, transparent)'
  }
})
