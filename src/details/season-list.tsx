import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Season } from '@/jellyfin/series.ts'
import { SkeletonRow } from '@/ui/skeleton-row.tsx'

import { EPISODE_GAP, EPISODE_PICTURE } from './episode-row.tsx'
import { SeasonRow } from './season-row.tsx'
import { SEASON_HEIGHT, isNearFocus } from './season-scroll.ts'

const SKELETON_SEASONS = ['first', 'second', 'third']
const SKELETON_EPISODES = 5

interface Props {
  readonly client: Pick<JellyfinClient, 'posterUrl'>
  readonly seasons: readonly Season[]
  readonly current: number
  readonly episodeIn: (season: Season) => string | null
  readonly focusedIn: (season: Season) => string | null
}

function SeasonList({ client, seasons, current, episodeIn, focusedIn }: Props) {
  return (
    <View style={[styles.list, { height: seasons.length * SEASON_HEIGHT }]}>
      {seasons.map(
        (season, at) =>
          isNearFocus(at, current) && (
            <View
              key={season.season.Id}
              style={[styles.season, { top: at * SEASON_HEIGHT }]}
            >
              <SeasonRow
                client={client}
                season={season}
                current={episodeIn(season)}
                focused={focusedIn(season)}
              />
            </View>
          )
      )}
    </View>
  )
}

function SeasonListSkeleton() {
  return (
    <View style={styles.list}>
      {SKELETON_SEASONS.map((season) => (
        <View key={season} style={styles.seasonToCome}>
          <SkeletonRow
            size={EPISODE_PICTURE}
            gap={EPISODE_GAP}
            count={SKELETON_EPISODES}
          />
        </View>
      ))}
    </View>
  )
}

const LAST_SKELETON_SEASON = SKELETON_SEASONS.length - 1

const styles = StyleSheet.create({
  list: { marginHorizontal: 80 },
  season: { position: 'absolute', right: 0, left: 0 },
  seasonToCome: { height: SEASON_HEIGHT, paddingTop: 46 }
})

export { LAST_SKELETON_SEASON, SeasonList, SeasonListSkeleton }
