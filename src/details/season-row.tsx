import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Season } from '@/jellyfin/series.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { EpisodeRow } from './episode-row.tsx'
import { SEASON_HEIGHT } from './season-scroll.ts'

interface Props {
  readonly client: Pick<JellyfinClient, 'posterUrl'>
  readonly season: Season
  readonly current: string | null
  readonly focused: string | null
}

const SeasonRow = memo(function SeasonRow({
  client,
  season: { season, episodes },
  current,
  focused
}: Props) {
  return (
    <View style={styles.season}>
      <Text
        style={[styles.name, focused !== null && styles.focusedName]}
        numberOfLines={1}
      >
        {season.Name}
      </Text>
      <EpisodeRow
        client={client}
        episodes={episodes}
        current={current}
        focused={focused}
      />
    </View>
  )
})

const styles = StyleSheet.create({
  season: { height: SEASON_HEIGHT },
  name: {
    height: 36,
    marginBottom: 10,
    color: theme.dim,
    fontSize: 28,
    fontWeight: '700'
  },
  focusedName: { color: theme.text }
})

export { SeasonRow }
