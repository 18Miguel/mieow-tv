import { useCallback } from 'react'
import { StyleSheet, View } from 'react-native'

import { useFocus } from '@/shared/focus/use-focus.ts'
import { EVERY_WAY, useHeldMoves } from '@/shared/focus/use-held-moves.ts'
import type { CastPerson } from '@/shared/jellyfin/cast.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { Notice } from '@/shared/ui/notice.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { COLUMNS } from '@/widgets/titles/grid-columns.ts'
import { TitleGrid } from '@/widgets/titles/title-grid.tsx'
import { useLoaded } from '@/widgets/titles/use-loaded.ts'
import { usePlayTitle } from '@/widgets/titles/use-play-title.ts'

const GRID_HEIGHT = 860

const NO_TITLES: readonly MediaItem[] = []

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
  const titles = value ?? NO_TITLES
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)
  const { focused, moveTo } = useFocus({
    group: {
      kind: 'grid',
      name: 'person-titles',
      columns: COLUMNS,
      children: titles.map(({ Id }) => Id)
    },
    onSelect: ({ index }) => onOpen(titles[index]!),
    onPlay: ({ index }) => void playTitle(titles[index]!)
  })
  useHeldMoves(EVERY_WAY, moveTo)
  const shownProblem = playProblem ?? problem

  return (
    <View style={styles.page}>
      <Text style={styles.name} numberOfLines={1}>
        {person.name}
      </Text>
      <TitleGrid
        client={client}
        titles={titles}
        index={focused?.index ?? 0}
        focused={focused !== null}
        height={GRID_HEIGHT}
        isLoading={isLoading}
        emptyText={value === null ? '' : strings.noTitlesWithPerson}
      />
      {shownProblem !== null && <Notice text={shownProblem} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingTop: 60, paddingHorizontal: 80 },
  name: { color: theme.text, fontSize: 60, fontWeight: '700' }
})

export { PersonScreen }
