import { useCallback } from 'react'
import { StyleSheet, View } from 'react-native'

import { useFocus } from '@/focus/use-focus.ts'
import type { CastPerson } from '@/jellyfin/cast.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { posterItem } from '@/titles/poster-item.ts'
import { useLoaded } from '@/titles/use-loaded.ts'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { Notice } from '@/ui/notice.tsx'
import { GRID_GAP, PosterGrid } from '@/ui/poster-grid.tsx'
import { SkeletonRow } from '@/ui/skeleton-row.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const POSTER = { width: 226, height: 339 }
const COLUMNS = 7
const GRID_HEIGHT = 860

interface Props {
  readonly client: JellyfinClient
  readonly person: CastPerson
  readonly onOpen: (title: MediaItem) => void
  readonly onPlay: (video: MediaItem) => void
}

function PersonScreen({ client, person, onOpen, onPlay }: Props) {
  const strings = useStrings()
  const { value, problem, isLoading } = useLoaded(
    useCallback(() => client.titlesWith(person.id), [client, person.id])
  )
  const titles = value ?? []
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)
  const { focused } = useFocus({
    group: {
      kind: 'grid',
      name: 'person-titles',
      columns: COLUMNS,
      children: titles.map(({ Id }) => Id)
    },
    onSelect: ({ index }) => onOpen(titles[index]!),
    onPlay: ({ index }) => void playTitle(titles[index]!)
  })
  const current = focused ? titles[focused.index] : undefined
  const isEmpty = value !== null && value.length === 0
  const shownProblem = playProblem ?? problem

  return (
    <View style={styles.page}>
      <Text style={styles.name} numberOfLines={1}>
        {person.name}
      </Text>
      <Text style={styles.title} numberOfLines={1}>
        {isEmpty
          ? strings.noTitlesWithPerson
          : [current?.Name, current?.ProductionYear]
              .filter(Boolean)
              .join(' · ')}
      </Text>
      {isLoading && (
        <SkeletonRow size={POSTER} gap={GRID_GAP} count={COLUMNS} />
      )}
      {focused && (
        <PosterGrid
          size={POSTER}
          columns={COLUMNS}
          height={GRID_HEIGHT}
          posters={titles.map((title) =>
            posterItem(title, client.posterUrl(title, POSTER.height))
          )}
          focusedIndex={focused.index}
        />
      )}
      {shownProblem !== null && <Notice text={shownProblem} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingTop: 60, paddingHorizontal: 80 },
  name: { color: theme.text, fontSize: 60, fontWeight: '700' },
  title: { height: 40, marginBottom: 24, color: theme.dim, fontSize: 28 }
})

export { PersonScreen }
