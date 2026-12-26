import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import { initialsOf } from './initials.ts'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const INITIALS_SCALE = 0.33

interface Props {
  readonly size: number
  readonly name: string
  readonly uri: string | null
}

function Portrait({ size, name, uri }: Props) {
  return (
    <View
      style={[
        styles.portrait,
        { width: size, height: size, borderRadius: size / 2 }
      ]}
    >
      {uri === null ? (
        <Text style={[styles.initials, { fontSize: size * INITIALS_SCALE }]}>
          {initialsOf(name)}
        </Text>
      ) : (
        <Image source={{ uri }} style={styles.image} contentFit="cover" />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  portrait: {
    justifyContent: 'center',
    backgroundColor: theme.surface,
    overflow: 'hidden'
  },
  image: { flex: 1 },
  initials: { color: theme.text, fontWeight: '600', textAlign: 'center' }
})

export { Portrait }
