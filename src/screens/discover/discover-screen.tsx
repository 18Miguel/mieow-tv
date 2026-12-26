import { StyleSheet, View } from 'react-native'

import { rowOf } from '@/shared/focus/row-of.ts'
import { ALONG_THE_ROW, useHeldMoves } from '@/shared/focus/use-held-moves.ts'
import { usePlaces } from '@/shared/focus/use-places.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import type { SeerrClient } from '@/shared/seerr/client.ts'
import { type SeerrTitle, inLibrary } from '@/shared/seerr/seerr-title.ts'
import { Button } from '@/shared/ui/button.tsx'
import { useSettled } from '@/shared/ui/use-settled.ts'
import { MainFrame } from '@/widgets/main/main-frame.tsx'
import { NAV_BAR_BOTTOM } from '@/widgets/main/nav-bar.tsx'
import {
  type MainNavigation,
  useMainFocus
} from '@/widgets/main/use-main-focus.ts'
import { RowsPage } from '@/widgets/titles/rows-page.tsx'
import { usePlayTitle } from '@/widgets/titles/use-play-title.ts'

import {
  type DiscoverRow,
  type DiscoverTitles,
  NO_TITLES,
  SEARCH_BUTTON,
  TOOLS,
  discoverGroup,
  discoverRowsGroup,
  shownRows,
  titleAt
} from './discover-rows.ts'
import { FocusedSeerrTitle } from './focused-seerr-title.tsx'
import { SeerrTitleRow } from './seerr-title-row.tsx'
import {
  type ChangeDiscoverTitles,
  useDiscoverRows
} from './use-discover-rows.ts'

const FOCUS_REST_MS = 300

interface Props {
  readonly client: JellyfinClient
  readonly seerr: SeerrClient
  readonly navigation: MainNavigation
  readonly titles: DiscoverTitles | null
  readonly onTitles: ChangeDiscoverTitles
  readonly onSearch: () => void
  readonly onOpen: (title: SeerrTitle) => void
  readonly onPlay: (video: MediaItem) => void
}

function DiscoverScreen({
  client,
  seerr,
  navigation,
  titles: loaded,
  onTitles,
  onSearch,
  onOpen,
  onPlay
}: Props) {
  const strings = useStrings()
  const { problem, notice } = useDiscoverRows(seerr, onTitles)
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)
  const titles = loaded ?? NO_TITLES

  const { focused, isFocused, moveTo } = useMainFocus({
    navigation,
    content: discoverGroup(titles),
    onSelect: (chosen) => {
      if (chosen.group === TOOLS) {
        onSearch()
        return
      }
      const title = titleAt(titles, chosen)
      if (title) onOpen(title)
    },
    onPlay: (chosen) => {
      const title = titleAt(titles, chosen)
      const owned = title && inLibrary(title)
      if (owned) void playTitle(owned)
    }
  })
  useHeldMoves(ALONG_THE_ROW, moveTo)

  const { keptIn, focusedIn } = usePlaces()
  const kept = focusedIn(discoverRowsGroup(titles))
  const title = useSettled(titleAt(titles, kept), FOCUS_REST_MS)
  const rows = shownRows(titles)
  const headings: Readonly<Record<DiscoverRow, string>> = {
    trending: strings.trending,
    'your-requests': strings.yourRequests,
    'popular-films': strings.popularFilms,
    'popular-series': strings.popularSeries,
    'upcoming-films': strings.upcomingFilms,
    'upcoming-series': strings.upcomingSeries
  }

  return (
    <MainFrame
      navigation={navigation}
      isFocused={isFocused}
      notice={playProblem ?? (rows.length === 0 ? null : notice)}
    >
      <RowsPage
        backdropUrl={title && seerr.pictureUrl(title.backdropPath, 'w1280')}
        focusedTitle={title && <FocusedSeerrTitle title={title} />}
        isLoading={loaded === null}
        currentRow={Math.max(
          0,
          rows.findIndex((row) => row === kept?.group)
        )}
        rows={rows.map((row) => ({
          name: row,
          content: (
            <SeerrTitleRow
              seerr={seerr}
              heading={headings[row]}
              titles={titles[row]}
              current={keptIn(rowOf(row, titles[row]))}
              focused={
                focused && isFocused(row, focused.item) ? focused.item : null
              }
            />
          )
        }))}
        emptyText={
          problem === null
            ? strings.nothingToDiscover
            : `${strings.discoverNotLoaded} ${problem}`
        }
      />
      <View style={styles.tools}>
        <Button
          look="blurred"
          icon="search"
          label={strings.searchEverything}
          focused={isFocused(TOOLS, SEARCH_BUTTON)}
        />
      </View>
    </MainFrame>
  )
}

const styles = StyleSheet.create({
  tools: {
    position: 'absolute',
    top: NAV_BAR_BOTTOM + 16,
    right: 0,
    left: 0,
    alignItems: 'center'
  }
})

export { DiscoverScreen }
