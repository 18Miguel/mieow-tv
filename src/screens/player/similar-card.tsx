import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { PosterRow } from '@/shared/ui/poster-row.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { posterItem } from '@/widgets/titles/poster-item.ts'

const PICTURE = { width: 400, height: 225 }

interface Props {
  readonly client: Pick<JellyfinClient, 'landscapeUrl'>
  readonly titles: readonly MediaItem[]
  readonly focusedIndex: number | null
}

const SimilarCard = memo(function SimilarCard({
  client,
  titles,
  focusedIndex
}: Props) {
  const strings = useStrings()
  const focused = focusedIndex === null ? undefined : titles[focusedIndex]
  return (
    <>
      <View style={styles.texts}>
        <Text style={styles.heading}>{strings.similarTitles}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {[focused?.Name, focused?.ProductionYear].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <View style={styles.row}>
        <PosterRow
          size={PICTURE}
          posters={titles.map((title) =>
            posterItem(title, client.landscapeUrl(title, PICTURE.height))
          )}
          current={focused?.Id ?? null}
          isFocused={(id) => id === focused?.Id}
        />
      </View>
    </>
  )
})

const styles = StyleSheet.create({
  texts: { height: 47, flexDirection: 'row', gap: 24 },
  heading: { color: theme.text, fontSize: 26, fontWeight: '700' },
  name: { flex: 1, color: theme.dim, fontSize: 26 },
  row: { height: PICTURE.height }
})

export { SimilarCard }
