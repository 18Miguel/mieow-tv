import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { rowOf } from '@/focus/row-of.ts'
import { usePlaces } from '@/focus/use-places.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { BACKDROP_HEIGHT, Backdrop } from '@/titles/backdrop.tsx'
import { type Row, RowList, RowListSkeleton } from '@/titles/row-list.tsx'
import { ROW_HEIGHT, menuLeft, scrolledBy } from '@/titles/row-scroll.ts'
import { ScrollTrack } from '@/titles/scroll-track.tsx'
import { TitleRow } from '@/titles/title-row.tsx'
import { DownHint } from '@/ui/down-hint.tsx'
import { Notice } from '@/ui/notice.tsx'

import { CastRow } from './cast-row.tsx'
import { CAST, SIMILAR, castRow, episodeRow } from './details-rows.ts'
import { SeasonRow } from './season-row.tsx'
import type { DetailsRows } from './use-details-rows.ts'

const HINT_HEIGHT = 52

interface Props {
  readonly client: Pick<
    JellyfinClient,
    'backdropUrl' | 'posterUrl' | 'landscapeUrl'
  >
  readonly title: MediaItem
  readonly below: DetailsRows
  readonly episodeMenu?: ReactNode
  readonly problem: string | null
  readonly children: ReactNode
}

function DetailsPage({
  client,
  title,
  below,
  episodeMenu,
  problem,
  children
}: Props) {
  const strings = useStrings()
  const { keptIn } = usePlaces()
  const { rows, names, startsAt, focused, currentRow, isBelow } = below
  const focusedIn = (row: string) =>
    focused?.group === row ? focused.item : null

  const focusedSeason = rows.seasons.find(
    ({ season }) => season.Id === focused?.group
  )

  const contents: Readonly<Record<string, ReactNode>> = {
    ...Object.fromEntries(
      rows.seasons.map((season) => [
        season.season.Id,
        <SeasonRow
          key={season.season.Id}
          client={client}
          season={season}
          current={keptIn(episodeRow(season, startsAt))}
          focused={focusedIn(season.season.Id)}
        />
      ])
    ),
    [CAST]: (
      <CastRow
        cast={rows.cast}
        current={keptIn(castRow(rows.cast))}
        focused={focusedIn(CAST)}
      />
    ),
    [SIMILAR]: (
      <TitleRow
        client={client}
        heading={strings.similarTitles}
        titles={rows.similar}
        current={keptIn(rowOf(SIMILAR, rows.similar))}
        focused={focusedIn(SIMILAR)}
      />
    )
  }
  const shown = names.map((name): Row => ({ name, content: contents[name] }))

  return (
    <View style={styles.page}>
      <Backdrop
        url={client.backdropUrl(title, BACKDROP_HEIGHT)}
        dimmed={isBelow}
      />
      <ScrollTrack
        key={below.isReturning ? 'returning' : 'settled'}
        scrolledBy={scrolledBy(isBelow ? currentRow : null)}
      >
        {children}
        {below.isLoadingRows ? (
          <RowListSkeleton />
        ) : (
          <RowList rows={shown} current={currentRow} />
        )}
      </ScrollTrack>
      {episodeMenu && focused && focusedSeason && (
        <View
          style={[
            styles.aboveFocusedRow,
            { left: menuLeft(focused.index, focusedSeason.episodes.length) }
          ]}
        >
          {episodeMenu}
        </View>
      )}
      {names.length > 0 && !isBelow && (
        <DownHint height={HINT_HEIGHT} opensNext />
      )}
      {problem !== null && <Notice text={problem} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  aboveFocusedRow: { position: 'absolute', bottom: ROW_HEIGHT }
})

export { DetailsPage }
