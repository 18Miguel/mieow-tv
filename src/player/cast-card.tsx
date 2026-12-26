import { StyleSheet, View } from 'react-native'

import type { CastMember } from '@/jellyfin/cast.ts'
import { Portrait } from '@/ui/portrait.tsx'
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
        <Member key={`${member.id} ${member.role}`} {...member} />
      ))}
    </View>
  )
}

function Member({ name, role, pictureUrl }: CastMember) {
  return (
    <View style={styles.member}>
      <View style={styles.portrait}>
        <Portrait size={PORTRAIT_SIZE} name={name} uri={pictureUrl} />
      </View>
      <Text style={styles.name} numberOfLines={2}>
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
  portrait: { marginBottom: 14 },
  name: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center'
  },
  role: { color: theme.dim, fontSize: 20 }
})

export { CAST_SHOWN, CastCard, PORTRAIT_SIZE }
