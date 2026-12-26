import { BlurView } from 'expo-blur'
import { StyleSheet } from 'react-native'

import { glassBlur } from './glass.ts'

interface Props {
  readonly radius: number
}

function GlassBlur({ radius }: Props) {
  return (
    <BlurView {...glassBlur} style={[styles.blur, { borderRadius: radius }]} />
  )
}

const styles = StyleSheet.create({
  blur: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden'
  }
})

export { GlassBlur }
