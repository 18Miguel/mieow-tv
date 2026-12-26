import { useRef } from 'react'
import { StyleSheet, type TextInputInstance, View } from 'react-native'

import { ALONG_THE_ROW, useHeldMoves } from '@/focus/use-held-moves.ts'
import { usePlaces } from '@/focus/use-places.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import type { MainScreen } from '@/main/main-screens.ts'
import { NAV_BAR_BOTTOM } from '@/main/nav-bar.tsx'
import { SearchBar } from '@/search/search-bar.tsx'
import { SearchField } from '@/search/search-field.tsx'
import { SEARCH_CONTENT, SEARCH_FIELD, titleAt } from '@/search/search-group.ts'
import { SearchResults } from '@/search/search-results.tsx'
import {
  NOTHING_SEARCHED,
  type SearchState,
  termOf,
  withOpenedResults,
  withText
} from '@/search/search-state.ts'
import { useSearchFocus } from '@/search/use-search-focus.ts'
import { type ChangeSearchState, useSearch } from '@/search/use-search.ts'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { Notice } from '@/ui/notice.tsx'

const RESULTS_TOP = NAV_BAR_BOTTOM + 48
const NOTICE_TOP = NAV_BAR_BOTTOM + 20

interface Props {
  readonly client: JellyfinClient
  readonly openedFrom: MainScreen
  readonly state: SearchState
  readonly onChange: ChangeSearchState
  readonly onOpen: (title: MediaItem) => void
  readonly onPlay: (video: MediaItem) => void
  readonly onLeave: () => void
}

function SearchScreen({
  client,
  openedFrom,
  state,
  onChange,
  onOpen,
  onPlay,
  onLeave
}: Props) {
  const input = useRef<TextInputInstance>(null)
  const openKeyboard = () => input.current?.focus()
  const term = termOf(state)
  const { found } = state
  const { problem, notice } = useSearch(client, term, onChange)
  const { playTitle, problem: playProblem } = usePlayTitle(client, (video) => {
    onChange(withOpenedResults)
    onPlay(video)
  })

  const { focused, isFocused, moveTo, isLeaving, leave, finishLeaving } =
    useSearchFocus({
      found,
      onSelect: (chosen) => {
        const title = titleAt(found, chosen)
        if (!title) {
          openKeyboard()
          return
        }
        onChange(withOpenedResults)
        onOpen(title)
      },
      onPlay: (chosen) => {
        const title = titleAt(found, chosen)
        if (title) void playTitle(title)
      },
      onLeaving: () => onChange(NOTHING_SEARCHED),
      onLeft: onLeave
    })
  useHeldMoves(ALONG_THE_ROW, moveTo)

  const shownNotice = playProblem ?? (found ? notice : null)
  const { keptIn } = usePlaces()
  const focusedIn = (group: string) =>
    focused && isFocused(group, focused.item) ? focused.item : null

  return (
    <View style={styles.page}>
      <SearchBar
        openedFrom={openedFrom}
        replacesNavBar={state.text === ''}
        isLeaving={isLeaving}
        onArrived={openKeyboard}
        onLeft={finishLeaving}
      >
        <SearchField
          input={input}
          text={state.text}
          focused={isFocused(SEARCH_CONTENT, SEARCH_FIELD)}
          onChangeText={(text) => onChange((last) => withText(last, text))}
          onTyped={(text) => {
            if (termOf({ text }) === '') leave()
          }}
        />
      </SearchBar>
      {term !== '' && (
        <View style={styles.results}>
          <SearchResults
            client={client}
            found={found}
            problem={problem}
            keptIn={keptIn}
            focusedIn={focusedIn}
          />
        </View>
      )}
      {shownNotice !== null && <Notice text={shownNotice} top={NOTICE_TOP} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  results: {
    position: 'absolute',
    top: RESULTS_TOP,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden'
  }
})

export { SearchScreen }
