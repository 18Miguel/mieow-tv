import type { Dispatch, SetStateAction } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Direction } from '@/focus/moves.ts'
import { useHeldMoves } from '@/focus/use-held-moves.ts'
import { usePlaces } from '@/focus/use-places.ts'
import { FocusedTitle } from '@/home/focused-title.tsx'
import { ROWS_TOP } from '@/home/home-layout.ts'
import { HomeRowOfCards } from '@/home/home-row.tsx'
import {
  type HomeRow,
  type HomeCards,
  NO_CARDS,
  homeGroup,
  homeRow,
  shownRows,
  videoAt
} from '@/home/home-rows.ts'
import { useHomeRows } from '@/home/use-home-rows.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { MainFrame } from '@/main/main-frame.tsx'
import { type MainNavigation, useMainFocus } from '@/main/use-main-focus.ts'
import { BACKDROP_HEIGHT, Backdrop } from '@/titles/backdrop.tsx'
import { RowList, RowListSkeleton } from '@/titles/row-list.tsx'
import { ROW_HEIGHT } from '@/titles/row-scroll.ts'
import { ScrollTrack } from '@/titles/scroll-track.tsx'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'
import { useSettled } from '@/ui/use-settled.ts'

const FOCUS_REST_MS = 300
const ALONG_THE_ROW: readonly Direction[] = ['left', 'right']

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
      current={navigation.current}
      isFocused={isFocused}
      notice={playProblem ?? (isEmpty ? null : notice)}
    >
      <Backdrop
        url={video && client.backdropUrl(video, BACKDROP_HEIGHT)}
        dimmed={false}
      />
      {video && <FocusedTitle client={client} video={video} />}
      <View style={styles.rows}>
        <ScrollTrack scrolledBy={currentRow * ROW_HEIGHT}>
          {isLoading ? (
            <RowListSkeleton />
          ) : (
            <RowList
              current={currentRow}
              rows={rows.map((row) => ({
                name: row,
                content: (
                  <HomeRowOfCards
                    client={client}
                    heading={headings[row]}
                    cards={cards[row]}
                    current={keptIn(homeRow(row, cards))}
                    focused={
                      focused && isFocused(row, focused.item)
                        ? focused.item
                        : null
                    }
                  />
                )
              }))}
            />
          )}
        </ScrollTrack>
      </View>
      {isEmpty && (
        <View style={styles.message}>
          <Text style={styles.messageText}>
            {problem === null
              ? strings.noTitles
              : `${strings.titlesNotLoaded} ${problem}`}
          </Text>
        </View>
      )}
    </MainFrame>
  )
}

const styles = StyleSheet.create({
  rows: {
    position: 'absolute',
    top: ROWS_TOP,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden'
  },
  message: {
    position: 'absolute',
    top: 0,
    right: 80,
    bottom: 0,
    left: 80,
    justifyContent: 'center'
  },
  messageText: { color: theme.text, fontSize: 32, textAlign: 'center' }
})

export { HomeScreen }
