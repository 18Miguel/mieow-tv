import { StyleSheet, View } from 'react-native'

import { isWatched, playedFractionOf } from '@/shared/jellyfin/progress.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { Poster } from '@/shared/ui/poster.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { CARD_GAP, CARD_PICTURE } from './card-size.ts'

interface Props {
  readonly video: Pick<MediaItem, 'Name' | 'RunTimeTicks' | 'UserData'>
  readonly uri: string | null
  readonly name: string
  readonly caption: string
  readonly mark?: string | null
  readonly faded?: boolean
  readonly focused: boolean
}

function CaptionedCard({
  video,
  uri,
  name,
  caption,
  mark = null,
  faded = false,
  focused
}: Props) {
  return (
    <View style={styles.card}>
      <View style={faded && styles.faded}>
        <Poster
          size={CARD_PICTURE}
          name={video.Name}
          uri={uri}
          playedFraction={playedFractionOf(video)}
          watched={isWatched(video)}
          mark={mark}
          focused={focused}
        />
      </View>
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
  caption: { marginHorizontal: 5, color: theme.dim, fontSize: 24 }
})

export { CaptionedCard }
