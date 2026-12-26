import { useMemo } from 'react'

import { ALONG_THE_ROW, useHeldMoves } from '@/shared/focus/use-held-moves.ts'
import { usePlaces } from '@/shared/focus/use-places.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import type { NavBarState } from '@/widgets/main/main-screens.ts'
import { SearchField } from '@/widgets/search-parts/search-field.tsx'
import {
  SEARCH_CONTENT,
  SEARCH_FIELD,
  titleAt
} from '@/widgets/search-parts/search-group.ts'
import { SearchPage } from '@/widgets/search-parts/search-page.tsx'
import { SearchResults } from '@/widgets/search-parts/search-results.tsx'
import {
  NOTHING_SEARCHED,
  type SearchState,
  termOf,
  withText
} from '@/widgets/search-parts/search-state.ts'
import type { ChangeSearchState } from '@/widgets/search-parts/use-search.ts'
import { useSearching } from '@/widgets/search-parts/use-searching.ts'
import { TitleRow } from '@/widgets/titles/title-row.tsx'

import { SearchBar } from './search-bar.tsx'
import { titlesInLibrary } from './titles-in-library.ts'
import { useSearchFocus } from './use-search-focus.ts'

interface Props {
  readonly client: JellyfinClient
  readonly navBar: NavBarState
  readonly state: SearchState<MediaItem>
  readonly onChange: ChangeSearchState<MediaItem>
  readonly onOpen: (title: MediaItem) => void
  readonly onPlay: (video: MediaItem) => void
  readonly onLeave: () => void
}

function SearchScreen({
  client,
  navBar,
  state,
  onChange,
  onOpen,
  onPlay,
  onLeave
}: Props) {
  const strings = useStrings()
  const { found } = state
  const { input, openKeyboard, open, playTitle, hasTerm, problem, notice } =
    useSearching({
      client,
      find: useMemo(() => titlesInLibrary(client), [client]),
      state,
      onChange,
      onOpen,
      onPlay
    })

  const { focused, isFocused, moveTo, isLeaving, leave, finishLeaving } =
    useSearchFocus({
      found,
      onSelect: (chosen) => open(titleAt(found, chosen)),
      onPlay: (chosen) => {
        const title = titleAt(found, chosen)
        if (title) void playTitle(title)
      },
      onLeaving: () => onChange(NOTHING_SEARCHED),
      onLeft: onLeave
    })
  useHeldMoves(ALONG_THE_ROW, moveTo)

  const { keptIn } = usePlaces()
  const focusedIn = (group: string) =>
    focused && isFocused(group, focused.item) ? focused.item : null

  return (
    <SearchPage
      notice={notice}
      field={
        <SearchBar
          navBar={navBar}
          replacesNavBar={state.text === ''}
          isLeaving={isLeaving}
          onArrived={openKeyboard}
          onLeft={finishLeaving}
        >
          <SearchField
            input={input}
            text={state.text}
            placeholder={strings.searchFor}
            focused={isFocused(SEARCH_CONTENT, SEARCH_FIELD)}
            onChangeText={(text) => onChange((last) => withText(last, text))}
            onTyped={(text) => {
              if (termOf({ text }) === '') leave()
            }}
          />
        </SearchBar>
      }
    >
      {hasTerm && (
        <SearchResults
          found={found}
          problem={problem}
          renderRow={({ titles, group }, heading) => (
            <TitleRow
              client={client}
              heading={heading}
              titles={titles}
              current={keptIn(group)}
              focused={focusedIn(group.name)}
            />
          )}
        />
      )}
    </SearchPage>
  )
}

export { SearchScreen }
