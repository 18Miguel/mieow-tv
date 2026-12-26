import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { Button } from '@/shared/ui/button.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

const PICTURE = { width: 400, height: 225 }

interface Props {
  readonly client: Pick<JellyfinClient, 'backdropUrl'>
  readonly item: MediaItem
  readonly badges: readonly string[]
  readonly isButtonFocused: boolean
}

function SummaryCard({ client, item, badges, isButtonFocused }: Props) {
  const strings = useStrings()
  const pictureUrl = client.backdropUrl(item, PICTURE.height)
  return (
    <View style={styles.summary}>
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
        <Text style={styles.overview} numberOfLines={5}>
          {item.Overview}
        </Text>
      </View>
      <View style={styles.button}>
        <Button
          icon="play"
          label={strings.playFromBeginning}
          focused={isButtonFocused}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  summary: { flex: 1, flexDirection: 'row', gap: 28 },
  side: { gap: 11 },
  picture: {
    ...PICTURE,
    borderRadius: theme.radius,
    backgroundColor: theme.surface,
    overflow: 'hidden'
  },
  image: { flex: 1 },
  badges: { height: 36, flexDirection: 'row', gap: 8 },
  badge: {
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: theme.surface
  },
  badgeText: { color: theme.text, fontSize: 24, fontWeight: '600' },
  texts: { flex: 1, justifyContent: 'center', gap: 4 },
  name: { color: theme.text, fontSize: 36, fontWeight: '700' },
  year: { color: theme.dim, fontSize: 24 },
  overview: { color: theme.dim, fontSize: 24, lineHeight: 32 },
  button: { alignSelf: 'center' }
})

export { SummaryCard }
