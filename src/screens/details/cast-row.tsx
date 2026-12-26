import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import type { CastMember } from '@/shared/jellyfin/cast.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { Portrait } from '@/shared/ui/portrait.tsx'
import { ScrollingRow } from '@/shared/ui/scrolling-row.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { HeadedRow } from '@/widgets/titles/headed-row.tsx'

const PORTRAIT_SIZE = 170
const RING = 5
const MEMBER_WIDTH = 210
const MEMBER_GAP = 14

interface CastCard extends CastMember {
  readonly key: string
}

interface Props {
  readonly cast: readonly CastCard[]
  readonly current: string | null
  readonly focused: string | null
}

const CastRow = memo(function CastRow({ cast, current, focused }: Props) {
  const strings = useStrings()
  return (
    <HeadedRow heading={strings.cast} focused={focused !== null}>
      <ScrollingRow
        items={cast}
        step={MEMBER_WIDTH + MEMBER_GAP}
        current={current}
        keyOf={({ key }) => key}
        renderItem={({ key, name, role, pictureUrl }) => (
          <View style={styles.member}>
            <View style={[styles.ring, key === focused && styles.focusedRing]}>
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
        )}
      />
    </HeadedRow>
  )
})

const styles = StyleSheet.create({
  member: {
    width: MEMBER_WIDTH,
    marginRight: MEMBER_GAP,
    alignItems: 'center'
  },
  ring: {
    borderRadius: PORTRAIT_SIZE / 2 + RING,
    borderWidth: RING,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.highlight },
  name: {
    marginTop: 6,
    color: theme.text,
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center'
  },
  role: { color: theme.dim, fontSize: 24 }
})

export { CastRow, PORTRAIT_SIZE, type CastCard }
