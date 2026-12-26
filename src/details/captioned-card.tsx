import { StyleSheet, View } from 'react-native'

import { isWatched, playedFractionOf } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { Poster } from '@/ui/poster.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const CARD_PICTURE = { width: 320, height: 180 }
const CARD_GAP = 24
const CARD_STEP = CARD_PICTURE.width + CARD_GAP

interface Props {
  readonly video: Pick<MediaItem, 'Name' | 'RunTimeTicks' | 'UserData'>
  readonly uri: string | null
  readonly name: string
  readonly caption: string
  readonly faded?: boolean
  readonly focused: boolean
}

function CaptionedCard({
  video,
  uri,
  name,
  caption,
  faded = false,
  focused
}: Props) {
  return (
    <View style={[styles.card, faded && styles.faded]}>
      <Poster
        size={CARD_PICTURE}
        name={video.Name}
        uri={uri}
        playedFraction={playedFractionOf(video)}
        watched={isWatched(video)}
        focused={focused}
      />
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.caption} numberOfLines={1}>
        {caption}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { width: CARD_PICTURE.width, marginRight: CARD_GAP },
  faded: { opacity: 0.5 },
  name: {
    marginTop: 6,
    marginHorizontal: 5,
    color: theme.text,
    fontSize: 24,
    fontWeight: '600'
  },
  caption: { marginHorizontal: 5, color: theme.dim, fontSize: 22 }
})

export { CARD_GAP, CARD_PICTURE, CARD_STEP, CaptionedCard }
