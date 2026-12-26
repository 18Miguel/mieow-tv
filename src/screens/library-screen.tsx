import { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Direction } from '@/focus/moves.ts'
import { useHeldMoves } from '@/focus/use-held-moves.ts'
import { usePlaces } from '@/focus/use-places.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { LibraryGrid } from '@/library/library-grid.tsx'
import {
  LIBRARIES,
  gridName,
  libraryGroup,
  titleGrid
} from '@/library/library-group.ts'
import {
  type LibraryState,
  currentLibrary,
  withShelf
} from '@/library/library-state.ts'
import type { Shelf } from '@/library/shelf.ts'
import {
  type ChangeLibraryState,
  useLibraries
} from '@/library/use-libraries.ts'
import { MainFrame } from '@/main/main-frame.tsx'
import { NAV_BAR_BOTTOM } from '@/main/nav-bar.tsx'
import { type MainNavigation, useMainFocus } from '@/main/use-main-focus.ts'
import { CAPTION_HEIGHT } from '@/titles/title-grid.tsx'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { CHOICE_RING, ChoicePill } from '@/ui/choice-pill.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const SCREEN_HEIGHT = 1080
const CHOICES_TOP = NAV_BAR_BOTTOM + 24
const CHOICES_HEIGHT = 84
const GRID_HEIGHT =
  SCREEN_HEIGHT - CHOICES_TOP - CHOICES_HEIGHT - CAPTION_HEIGHT
const EVERY_WAY: readonly Direction[] = ['up', 'down', 'left', 'right']

const NO_TITLES: readonly MediaItem[] = []

interface Props {
  readonly client: JellyfinClient
  readonly navigation: MainNavigation
  readonly state: LibraryState
  readonly onChange: ChangeLibraryState
  readonly onOpen: (title: MediaItem) => void
  readonly onPlay: (video: MediaItem) => void
}

function LibraryScreen({
  client,
  navigation,
  state,
  onChange,
  onOpen,
  onPlay
}: Props) {
  const strings = useStrings()
  const { problem } = useLibraries(client, onChange)
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)
  const libraries = state.libraries ?? []
  const library = currentLibrary(state)
  const shelf = library ? state.shelves[library.id] : undefined
  const titles = shelf?.titles ?? NO_TITLES
  const titleIds = useMemo(() => titles.map(({ Id }) => Id), [titles])

  const { focused, isFocused, moveTo } = useMainFocus({
    navigation,
    content: libraryGroup(libraries, library, titleIds),
    onSelect: ({ group, item, index }) => {
      if (group === LIBRARIES) onChange((last) => ({ ...last, openId: item }))
      else onOpen(titles[index]!)
    },
    onPlay: ({ group, index }) => {
      if (group !== LIBRARIES) void playTitle(titles[index]!)
    }
  })
  useHeldMoves(EVERY_WAY, moveTo)

  const { focusedIn } = usePlaces()
  const kept = library && focusedIn(titleGrid(library, titleIds))
  const keepShelf = (libraryId: string, next: Shelf) =>
    onChange((last) => withShelf(last, libraryId, next))
  const isEmpty = state.libraries?.length === 0

  return (
    <MainFrame
      current={navigation.current}
      isFocused={isFocused}
      notice={playProblem ?? (state.libraries ? null : problem)}
    >
      <View style={styles.content}>
        <View style={styles.choices}>
          {libraries.map(({ id, name }) => (
            <ChoicePill
              key={id}
              label={name}
              isCurrent={id === library?.id}
              focused={isFocused(LIBRARIES, id)}
            />
          ))}
        </View>
        {library && (
          <LibraryGrid
            key={library.id}
            client={client}
            library={library}
            shelf={shelf}
            index={kept?.index ?? 0}
            focused={
              focused !== null && isFocused(gridName(library), focused.item)
            }
            height={GRID_HEIGHT}
            onShelf={keepShelf}
          />
        )}
        {isEmpty && <Text style={styles.message}>{strings.noLibraries}</Text>}
      </View>
    </MainFrame>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingTop: CHOICES_TOP, paddingHorizontal: 80 },
  choices: {
    height: CHOICES_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: -CHOICE_RING
  },
  message: { color: theme.text, fontSize: 32, textAlign: 'center' }
})

export { LibraryScreen }
