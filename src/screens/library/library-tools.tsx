import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Library } from '@/shared/jellyfin/library.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { Button } from '@/shared/ui/button.tsx'
import { OptionMenu } from '@/shared/ui/option-menu.tsx'

import {
  arrangementLabels,
  filterOptions,
  sortOptions,
  tickedFilters,
  tickedOrder
} from './arrangement-options.ts'
import { ARRANGE, FILTER, SORT } from './library-group.ts'
import { type Arranging, FILTER_MENU, SORT_MENU } from './use-arranging.ts'
import { useGenres } from './use-genres.ts'

const NO_GENRES: readonly string[] = []

interface Props {
  readonly client: Pick<JellyfinClient, 'genresIn'>
  readonly library: Pick<Library, 'id' | 'holds'>
  readonly arranging: Arranging
  readonly genres: readonly string[] | undefined
  readonly isFocused: (group: string, item: string) => boolean
  readonly onGenres: (libraryId: string, genres: readonly string[]) => void
  readonly onProblem: (problem: string) => void
}

function LibraryTools({
  client,
  library,
  arranging: { arrangement, menu, chooseSort, toggle },
  genres,
  isFocused,
  onGenres,
  onProblem
}: Props) {
  const strings = useStrings()
  const { filters } = arrangement
  const labels = arrangementLabels(arrangement, strings)
  useGenres({
    client,
    library,
    isKnown: genres !== undefined,
    isMenuOpen: menu === FILTER_MENU,
    onGenres,
    onProblem
  })

  return (
    <View style={styles.tools}>
      <View>
        <Button
          icon="sort"
          label={labels.sort}
          focused={isFocused(ARRANGE, SORT)}
        />
        {menu === SORT_MENU && (
          <OptionMenu
            layer={SORT_MENU}
            look="alone"
            opens="below"
            options={sortOptions(strings)}
            ticked={tickedOrder(arrangement)}
            onChoose={chooseSort}
          />
        )}
      </View>
      <View>
        <Button
          icon="filter"
          label={labels.filter}
          focused={isFocused(ARRANGE, FILTER)}
        />
        {menu === FILTER_MENU && (
          <OptionMenu
            layer={FILTER_MENU}
            look="alone"
            opens="below"
            options={filterOptions(genres ?? NO_GENRES, strings)}
            ticked={tickedFilters(filters)}
            onChoose={toggle}
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  tools: { flexDirection: 'row', gap: 10 }
})

export { LibraryTools }
