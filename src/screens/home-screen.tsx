import { StyleSheet, View } from 'react-native'

import { rowOf } from '@/focus/row-of.ts'
import { usePlaces } from '@/focus/use-places.ts'
import { FILMS, SERIES, useLatestTitles } from '@/home/use-latest-titles.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { MainPage } from '@/main/main-page.tsx'
import { type MainNavigation, useMainFocus } from '@/main/use-main-focus.ts'
import { posterItem } from '@/titles/poster-item.ts'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { Notice } from '@/ui/notice.tsx'
import { POSTER_GAP, PosterRow } from '@/ui/poster-row.tsx'
import { SkeletonRow } from '@/ui/skeleton-row.tsx'
import { Bone, Skeleton } from '@/ui/skeleton.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const POSTER = { width: 200, height: 300 }
const SKELETON_POSTERS = 8

interface Props {
  readonly client: JellyfinClient
  readonly navigation: MainNavigation
  readonly onOpen: (title: MediaItem) => void
  readonly onPlay: (video: MediaItem) => void
  readonly onSignedOut: () => void
}

function HomeScreen({
  client,
  navigation,
  onOpen,
  onPlay,
  onSignedOut
}: Props) {
  const strings = useStrings()
  const { titles, message, isLoading } = useLatestTitles(client, onSignedOut)
  const { playTitle, problem } = usePlayTitle(client, onPlay)
  const rows = [
    { name: FILMS, heading: strings.latestFilms },
    { name: SERIES, heading: strings.latestSeries }
  ] as const
  const titleIn = (group: string, index: number) =>
    rows.flatMap(({ name }) => (name === group ? titles[name] : []))[index]

  const { keptIn } = usePlaces()
  const { focused, isFocused } = useMainFocus({
    navigation,
    content: {
      kind: 'column',
      name: 'home-content',
      children: rows.map(({ name }) => rowOf(name, titles[name]))
    },
    onSelect: ({ group, index }) => onOpen(titleIn(group, index)!),
    onPlay: ({ group, index }) => void playTitle(titleIn(group, index)!)
  })

  const current = focused ? titleIn(focused.group, focused.index) : undefined
  return (
    <MainPage current={navigation.current} isFocused={isFocused}>
      <View style={styles.page}>
        {isLoading ? (
          <Skeleton style={styles.heroSkeleton}>
            <Bone width={620} height={54} />
            <Bone width={90} height={24} />
          </Skeleton>
        ) : (
          <>
            <Text style={styles.title} numberOfLines={1}>
              {current?.Name ?? 'MiEOW TV'}
            </Text>
            <Text style={styles.detail}>
              {message || String(current?.ProductionYear ?? '')}
            </Text>
          </>
        )}
        {rows.map(
          ({ name, heading }) =>
            (isLoading || titles[name].length > 0) && (
              <View key={name}>
                <Text style={styles.heading}>{heading}</Text>
                <View style={styles.row}>
                  {isLoading ? (
                    <SkeletonRow
                      size={POSTER}
                      gap={POSTER_GAP}
                      count={SKELETON_POSTERS}
                    />
                  ) : (
                    <PosterRow
                      size={POSTER}
                      posters={titles[name].map((title) =>
                        posterItem(
                          title,
                          client.posterUrl(title, POSTER.height)
                        )
                      )}
                      current={keptIn(rowOf(name, titles[name]))}
                      isFocused={(id) => isFocused(name, id)}
                    />
                  )}
                </View>
              </View>
            )
        )}
        {problem !== null && <Notice text={problem} />}
      </View>
    </MainPage>
  )
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 80,
    paddingVertical: 50
  },
  title: { color: theme.text, fontSize: 60, fontWeight: '700' },
  heroSkeleton: { height: 107, marginBottom: 24, gap: 18, paddingTop: 8 },
  detail: { color: theme.dim, fontSize: 28, marginBottom: 24 },
  heading: { color: theme.text, fontSize: 30, marginBottom: 14 },
  row: { height: POSTER.height + 24 }
})

export { HomeScreen }
