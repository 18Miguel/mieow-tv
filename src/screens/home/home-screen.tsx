import type { Dispatch, SetStateAction } from 'react'

import { ALONG_THE_ROW, useHeldMoves } from '@/shared/focus/use-held-moves.ts'
import { usePlaces } from '@/shared/focus/use-places.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { useSettled } from '@/shared/ui/use-settled.ts'
import { MainFrame } from '@/widgets/main/main-frame.tsx'
import {
  type MainNavigation,
  useMainFocus
} from '@/widgets/main/use-main-focus.ts'
import { BACKDROP_HEIGHT } from '@/widgets/titles/backdrop.tsx'
import { RowsPage } from '@/widgets/titles/rows-page.tsx'
import { usePlayTitle } from '@/widgets/titles/use-play-title.ts'

import { FocusedTitle } from './focused-title.tsx'
import { HomeRowOfCards } from './home-row.tsx'
import {
  type HomeRow,
  type HomeCards,
  NO_CARDS,
  homeGroup,
  homeRow,
  shownRows,
  videoAt
} from './home-rows.ts'
import { useHomeRows } from './use-home-rows.ts'

const FOCUS_REST_MS = 300

interface Props {
  readonly client: JellyfinClient
  readonly navigation: MainNavigation
  readonly cards: HomeCards | null
  readonly onCards: Dispatch<SetStateAction<HomeCards | null>>
  readonly onOpen: (video: MediaItem) => void
  readonly onPlay: (video: MediaItem) => void
  readonly onSignedOut: () => void
}

function HomeScreen({
  client,
  navigation,
  cards: loaded,
  onCards,
  onOpen,
  onPlay,
  onSignedOut
}: Props) {
  const strings = useStrings()
  const { problem, notice } = useHomeRows({ client, onCards, onSignedOut })
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)
  const isLoading = loaded === null
  const cards = loaded ?? NO_CARDS
  const group = homeGroup(cards)

  const { focused, isFocused, moveTo } = useMainFocus({
    navigation,
    content: group,
    onSelect: (chosen) => {
      const video = videoAt(cards, chosen)
      if (video) onOpen(video)
    },
    onPlay: (chosen) => {
      const video = videoAt(cards, chosen)
      if (video) void playTitle(video)
    }
  })
  useHeldMoves(ALONG_THE_ROW, moveTo)

  const { keptIn, focusedIn } = usePlaces()
  const kept = focusedIn(group)
  const video = useSettled(videoAt(cards, kept), FOCUS_REST_MS)
  const rows = shownRows(cards)
  const currentRow = Math.max(
    0,
    rows.findIndex((row) => row === kept?.group)
  )
  const headings: Readonly<Record<HomeRow, string>> = {
    'continue-watching': strings.continueWatching,
    'next-up': strings.nextUp,
    'latest-films': strings.latestFilms,
    'latest-series': strings.latestSeries
  }
  const isEmpty = !isLoading && rows.length === 0

  return (
    <MainFrame
      navigation={navigation}
      isFocused={isFocused}
      notice={playProblem ?? (isEmpty ? null : notice)}
    >
      <RowsPage
        backdropUrl={video && client.backdropUrl(video, BACKDROP_HEIGHT)}
        focusedTitle={video && <FocusedTitle client={client} video={video} />}
        isLoading={isLoading}
        currentRow={currentRow}
        rows={rows.map((row) => ({
          name: row,
          content: (
            <HomeRowOfCards
              client={client}
              heading={headings[row]}
              cards={cards[row]}
              current={keptIn(homeRow(row, cards))}
              focused={
                focused && isFocused(row, focused.item) ? focused.item : null
              }
            />
          )
        }))}
        emptyText={
          problem === null
            ? strings.noTitles
            : `${strings.titlesNotLoaded} ${problem}`
        }
      />
    </MainFrame>
  )
}

export { HomeScreen }
