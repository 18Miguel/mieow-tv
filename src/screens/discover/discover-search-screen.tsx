import { useCallback, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { ALONG_THE_ROW, useHeldMoves } from '@/shared/focus/use-held-moves.ts'
import { usePlaces } from '@/shared/focus/use-places.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import type { SeerrClient } from '@/shared/seerr/client.ts'
import { type SeerrTitle, inLibrary } from '@/shared/seerr/seerr-title.ts'
import {
  FIELD_PLACE,
  SearchField
} from '@/widgets/search-parts/search-field.tsx'
import {
  SEARCH_CONTENT,
  SEARCH_FIELD,
  titleAt
} from '@/widgets/search-parts/search-group.ts'
import { SearchPage } from '@/widgets/search-parts/search-page.tsx'
import { SearchResults } from '@/widgets/search-parts/search-results.tsx'
import {
  type SearchState,
  termOf,
  withText
} from '@/widgets/search-parts/search-state.ts'
import type { ChangeSearchState } from '@/widgets/search-parts/use-search.ts'
import { useSearching } from '@/widgets/search-parts/use-searching.ts'

import { SeerrTitleRow } from './seerr-title-row.tsx'
import { useDiscoverSearchFocus } from './use-discover-search-focus.ts'

interface Props {
  readonly client: JellyfinClient
  readonly seerr: SeerrClient
  readonly state: SearchState<SeerrTitle>
  readonly onChange: ChangeSearchState<SeerrTitle>
  readonly onOpen: (title: SeerrTitle) => void
  readonly onPlay: (video: MediaItem) => void
  readonly onLeave: () => void
}

function DiscoverSearchScreen({
  client,
  seerr,
  state,
  onChange,
  onOpen,
  onPlay,
  onLeave
}: Props) {
  const strings = useStrings()
  const [isNewSearch] = useState(state.text === '')
  const { found } = state
  const { input, open, playTitle, hasTerm, problem, notice } = useSearching({
    client,
    find: useCallback((words: string) => seerr.titlesMatching(words), [seerr]),
    state,
    onChange,
    onOpen,
    onPlay
  })

  useEffect(() => {
    if (isNewSearch) input.current?.focus()
  }, [input, isNewSearch])

  const { focused, isFocused, moveTo } = useDiscoverSearchFocus({
    found,
    onSelect: (chosen) => open(titleAt(found, chosen)),
    onPlay: (chosen) => {
      const title = titleAt(found, chosen)
      const owned = title && inLibrary(title)
      if (owned) void playTitle(owned)
    }
  })
  useHeldMoves(ALONG_THE_ROW, moveTo)
  const { keptIn } = usePlaces()

  return (
    <SearchPage
      notice={notice}
      field={
        <View style={styles.field}>
          <SearchField
            input={input}
            text={state.text}
            placeholder={strings.searchEverything}
            focused={isFocused(SEARCH_CONTENT, SEARCH_FIELD)}
            onChangeText={(text) => onChange((last) => withText(last, text))}
            onTyped={(text) => {
              if (termOf({ text }) === '') onLeave()
            }}
          />
        </View>
      }
    >
      {hasTerm && (
        <SearchResults
          found={found}
          problem={problem}
          renderRow={({ titles, group }, heading) => (
            <SeerrTitleRow
              seerr={seerr}
              heading={heading}
              titles={titles}
              current={keptIn(group)}
              focused={
                focused && isFocused(group.name, focused.item)
                  ? focused.item
                  : null
              }
            />
          )}
        />
      )}
    </SearchPage>
  )
}

const styles = StyleSheet.create({ field: FIELD_PLACE })

export { DiscoverSearchScreen }
