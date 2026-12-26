import { BlurView } from 'expo-blur'
import { StyleSheet } from 'react-native'

interface Props {
  readonly radius: number
}

function GlassBlur({ radius }: Props) {
  return (
    <BlurView
      intensity={50}
      tint="default"
      style={[styles.blur, { borderRadius: radius }]}
    />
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
