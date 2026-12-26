import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

const BACKDROP_HEIGHT = 1080
const FADE_MS = 300

interface Props {
  readonly url: string | null
}

function Backdrop({ url }: Props) {
  return (
    <>
      {url !== null && (
        <Image
          source={{ uri: url }}
          style={styles.whole}
          contentFit="cover"
          transition={FADE_MS}
        />
      )}
      <View style={[styles.whole, styles.shade]} />
    </>
  )
}

const styles = StyleSheet.create({
  whole: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  shade: {
    experimental_backgroundImage:
      'linear-gradient(to right, rgba(0, 0, 0, 0.8) 20%, transparent 85%), linear-gradient(to top, rgba(0, 0, 0, 0.8) 10%, transparent 70%)'
  }
})

export { Backdrop, BACKDROP_HEIGHT }
