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
  ARRANGE,
  CLEAR_FILTERS,
  LIBRARIES,
  NO_MATCHES,
  gridName,
  libraryGroup,
  titleGrid
} from '@/library/library-group.ts'
import {
  type LibraryState,
  currentLibrary,
  hasNoMatches,
  withGenres,
  withShelf
} from '@/library/library-state.ts'
import { LibraryTools } from '@/library/library-tools.tsx'
import { useArranging } from '@/library/use-arranging.ts'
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
import { RING } from '@/ui/glass-pill.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'
import { useMessage } from '@/ui/use-message.ts'

const SCREEN_HEIGHT = 1080
const CHOICES_TOP = NAV_BAR_BOTTOM + 24
const CHOICES_HEIGHT = 84
const GRID_HEIGHT =
  SCREEN_HEIGHT - CHOICES_TOP - CHOICES_HEIGHT - CAPTION_HEIGHT
const EVERY_WAY: readonly Direction[] = ['up', 'down', 'left', 'right']

const SIDE = 80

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
  const [genresProblem, showGenresProblem] = useMessage()
  const libraries = state.libraries ?? []
  const library = currentLibrary(state)
  const arranging = useArranging(library, state, onChange)
  const shelf = library ? state.shelves[library.id] : undefined
  const titles = shelf?.titles ?? NO_TITLES
  const titleIds = useMemo(() => titles.map(({ Id }) => Id), [titles])
  const isUnmatched = library !== null && hasNoMatches(state, library.id)

  const selects: Readonly<Partial<Record<string, (item: string) => void>>> = {
    [LIBRARIES]: (openId) => onChange((last) => ({ ...last, openId })),
    [ARRANGE]: arranging.openMenu,
    [NO_MATCHES]: arranging.clearFilters
  }

  const { focused, isFocused, moveTo } = useMainFocus({
    navigation,
    content: libraryGroup(libraries, library, titleIds, isUnmatched),
    onSelect: ({ group, item, index }) => {
      const select = selects[group]
      if (select) select(item)
      else onOpen(titles[index]!)
    },
    onPlay: ({ group, index }) => {
      if (!selects[group]) void playTitle(titles[index]!)
    }
  })
  useHeldMoves(EVERY_WAY, moveTo)

  const { focusedIn } = usePlaces()
  const kept = library && focusedIn(titleGrid(library, titleIds))
  const isEmpty = state.libraries?.length === 0

  const openLibrary = () => {
    if (!library) return null
    const { arrangement } = arranging
    return (
      <LibraryGrid
        key={`${library.id} ${JSON.stringify(arrangement)}`}
        client={client}
        listing={{ library, ...arrangement }}
        shelf={shelf}
        index={kept?.index ?? 0}
        focused={focused !== null && isFocused(gridName(library), focused.item)}
        hasNoMatches={isUnmatched}
        isClearFocused={isFocused(NO_MATCHES, CLEAR_FILTERS)}
        height={GRID_HEIGHT}
        onShelf={(next) =>
          onChange((last) => withShelf(last, library.id, arrangement, next))
        }
      />
    )
  }

  return (
    <MainFrame
      current={navigation.current}
      isFocused={isFocused}
      notice={
        playProblem ?? genresProblem ?? (state.libraries ? null : problem)
      }
    >
      <View style={styles.content}>
        {openLibrary()}
        {isEmpty && <Text style={styles.message}>{strings.noLibraries}</Text>}
      </View>
      <View style={styles.choices}>
        <View style={styles.libraries}>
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
          <LibraryTools
            client={client}
            library={library}
            arranging={arranging}
            genres={state.genres[library.id]}
            isFocused={isFocused}
            onGenres={(id, genres) =>
              onChange((last) => withGenres(last, id, genres))
            }
            onProblem={showGenresProblem}
          />
        )}
      </View>
    </MainFrame>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: CHOICES_TOP + CHOICES_HEIGHT,
    paddingHorizontal: SIDE
  },
  choices: {
    position: 'absolute',
    top: CHOICES_TOP,
    right: SIDE - RING,
    left: SIDE - CHOICE_RING,
    height: CHOICES_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 40
  },
  libraries: { flexShrink: 1, flexDirection: 'row', gap: 6 },
  message: { color: theme.text, fontSize: 32, textAlign: 'center' }
})

export { LibraryScreen }
