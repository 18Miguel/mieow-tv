import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import { useFocus } from '@/focus/use-focus.ts'
import { usePressHandler } from '@/focus/use-press-handler.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const SUMMARY_LAYER = 'player-summary'
const SUMMARY_HEIGHT = 250
const SUMMARY_PICTURE = { width: 284, height: 160 }

const PLAY_FROM_BEGINNING = 'play-from-beginning'

interface Props {
  readonly item: Pick<MediaItem, 'Name' | 'ProductionYear' | 'Overview'>
  readonly pictureUrl: string | null
  readonly badges: readonly string[]
  readonly onPlayFromBeginning: () => void
  readonly onClose: () => void
}

function SummaryCard({
  item,
  pictureUrl,
  badges,
  onPlayFromBeginning,
  onClose
}: Props) {
  const strings = useStrings()
  const { isFocused } = useFocus({
    group: {
      kind: 'row',
      name: SUMMARY_LAYER,
      children: [PLAY_FROM_BEGINNING]
    },
    layer: SUMMARY_LAYER,
    onSelect: onPlayFromBeginning
  })

  usePressHandler((key) => {
    if (key === 'up') onClose()
  })

  return (
    <View style={styles.card}>
      <View style={styles.side}>
        <View style={styles.picture}>
          {pictureUrl !== null && (
            <Image
              source={{ uri: pictureUrl }}
              style={styles.image}
              contentFit="cover"
            />
          )}
        </View>
        <View style={styles.badges}>
          {badges.map((badge) => (
            <View key={badge} style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={1}>
          {item.Name}
        </Text>
        {item.ProductionYear !== undefined && (
          <Text style={styles.year}>{item.ProductionYear}</Text>
        )}
        <Text style={styles.overview} numberOfLines={3}>
          {item.Overview}
        </Text>
      </View>
      <Button
        icon="play"
        label={strings.playFromBeginning}
        focused={isFocused(SUMMARY_LAYER, PLAY_FROM_BEGINNING)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    height: SUMMARY_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    paddingHorizontal: 24,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    backgroundColor: theme.menuOverVideo
  },
  side: { gap: 10 },
  picture: {
    ...SUMMARY_PICTURE,
    borderRadius: theme.radius,
    backgroundColor: theme.surface,
    overflow: 'hidden'
  },
  image: { flex: 1 },
  badges: { height: 32, flexDirection: 'row', gap: 8 },
  badge: {
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: theme.surface
  },
  badgeText: { color: theme.text, fontSize: 18, fontWeight: '600' },
  texts: { flex: 1, gap: 4 },
  name: { color: theme.text, fontSize: 36, fontWeight: '700' },
  year: { color: theme.dim, fontSize: 24 },
  overview: { color: theme.dim, fontSize: 24, lineHeight: 32 }
})

export { SUMMARY_LAYER, SUMMARY_HEIGHT, SUMMARY_PICTURE, SummaryCard }
