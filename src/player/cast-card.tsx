import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import type { CastMember } from '@/jellyfin/cast.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const PORTRAIT_SIZE = 180
const CAST_SHOWN = 8

interface Props {
  readonly cast: readonly CastMember[]
}

function CastCard({ cast }: Props) {
  return (
    <View style={styles.cast}>
      {cast.map((member) => (
        <Portrait key={`${member.id} ${member.role}`} {...member} />
      ))}
    </View>
  )
}

function Portrait({ name, role, pictureUrl }: CastMember) {
  return (
    <View style={styles.member}>
      <View style={styles.portrait}>
        {pictureUrl !== null && (
          <Image
            source={{ uri: pictureUrl }}
            style={styles.image}
            contentFit="cover"
          />
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      {role !== null && (
        <Text style={styles.role} numberOfLines={1}>
          {role}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  cast: { flexDirection: 'row', gap: 16 },
  member: { width: 199, alignItems: 'center' },
  portrait: {
    width: PORTRAIT_SIZE,
    height: PORTRAIT_SIZE,
    marginBottom: 14,
    borderRadius: PORTRAIT_SIZE / 2,
    backgroundColor: theme.surface,
    overflow: 'hidden'
  },
  image: { flex: 1 },
  name: { color: theme.text, fontSize: 22, fontWeight: '600' },
  role: { color: theme.dim, fontSize: 20 }
})

export { CAST_SHOWN, CastCard, PORTRAIT_SIZE }
