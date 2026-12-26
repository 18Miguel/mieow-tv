import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { isWatched, playedFractionOf } from '@/jellyfin/progress.ts'
import { isMissing } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { Poster } from '@/ui/poster.tsx'
import { ScrollingRow } from '@/ui/scrolling-row.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { episodeCaption } from './episode-caption.ts'

const EPISODE_PICTURE = { width: 320, height: 180 }
const EPISODE_GAP = 24

interface Props {
  readonly client: Pick<JellyfinClient, 'posterUrl'>
  readonly episodes: readonly MediaItem[]
  readonly current: string | null
  readonly focused: string | null
}

function EpisodeRow({ client, episodes, current, focused }: Props) {
  const wording = { strings: useStrings(), formats: useFormats() }
  const [now] = useState(() => new Date())
  return (
    <ScrollingRow
      items={episodes}
      step={EPISODE_PICTURE.width + EPISODE_GAP}
      current={current}
      keyOf={({ Id }) => Id}
      renderItem={(episode) => (
        <View style={[styles.episode, isMissing(episode) && styles.missing]}>
          <Poster
            size={EPISODE_PICTURE}
            name={episode.Name}
            uri={client.posterUrl(episode, EPISODE_PICTURE.height)}
            playedFraction={playedFractionOf(episode)}
            watched={isWatched(episode)}
            focused={episode.Id === focused}
          />
          <Text style={styles.name} numberOfLines={1}>
            {[episode.IndexNumber, episode.Name]
              .filter((part) => part !== undefined)
              .join('. ')}
          </Text>
          <Text style={styles.caption} numberOfLines={1}>
            {episodeCaption(episode, wording, now)}
          </Text>
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  episode: { width: EPISODE_PICTURE.width, marginRight: EPISODE_GAP },
  missing: { opacity: 0.5 },
  name: {
    marginTop: 6,
    marginHorizontal: 5,
    color: theme.text,
    fontSize: 24,
    fontWeight: '600'
  },
  caption: { marginHorizontal: 5, color: theme.dim, fontSize: 22 }
})

export { EPISODE_GAP, EPISODE_PICTURE, EpisodeRow }
