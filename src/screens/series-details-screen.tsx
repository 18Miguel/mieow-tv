import {
  DetailsButtons,
  FAVOURITE,
  MAIN,
  MORE,
  buttonRow
} from '@/details/details-buttons.tsx'
import { DetailsFront } from '@/details/details-front.tsx'
import { DetailsPage } from '@/details/details-page.tsx'
import { ScrollTrack } from '@/details/scroll-track.tsx'
import {
  LAST_SKELETON_SEASON,
  SeasonList,
  SeasonListSkeleton
} from '@/details/season-list.tsx'
import { BUTTONS_BOTTOM, scrolledBy } from '@/details/season-scroll.ts'
import { useFavourite } from '@/details/use-favourite.ts'
import { useMoreMenu } from '@/details/use-more-menu.tsx'
import { useSeasons, useSeries } from '@/details/use-series.ts'
import type { FocusGroup } from '@/focus/moves.ts'
import { rowOf } from '@/focus/row-of.ts'
import { useFocus } from '@/focus/use-focus.ts'
import { usePlaces } from '@/focus/use-places.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import { type Season, isMissing } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { DownHint } from '@/ui/down-hint.tsx'
import { useProblem } from '@/ui/use-problem.ts'

const DETAILS = 'series-details'
const SEASONS = 'seasons'
const HINT_HEIGHT = 52

interface Props {
  readonly client: JellyfinClient
  readonly listed: MediaItem
  readonly onPlay: (episode: MediaItem) => void
}

function SeriesDetailsScreen({ client, listed, onPlay }: Props) {
  const details = useSeries(client, listed)
  const { series = null, toPlay = null } = details.value ?? {}
  const loadedSeasons = useSeasons(client, listed.Id)
  const seasons = loadedSeasons.value ?? []
  const [saveProblem, showSaveProblem] = useProblem()
  const favourite = useFavourite(client, series, showSaveProblem)
  const { keptIn, lastIn } = usePlaces()

  const wasBrowsing = lastIn(DETAILS) === SEASONS
  const canFocus = series !== null && !(wasBrowsing && loadedSeasons.isLoading)
  const episodesIn = ({ season, episodes }: Season) =>
    rowOf(season.Id, episodes, toPlay?.Id)
  const seasonColumn: FocusGroup = {
    kind: 'column',
    name: SEASONS,
    children: seasons.map(episodesIn),
    startsAt: toPlay?.SeasonId
  }
  const group: FocusGroup = {
    kind: 'column',
    name: DETAILS,
    children: canFocus ? [buttonRow(toPlay !== null), seasonColumn] : []
  }
  const isBrowsing = canFocus ? keptIn(group) === SEASONS : wasBrowsing
  const isLoadingSeasons = details.isLoading || loadedSeasons.isLoading
  const isReturning = wasBrowsing && isLoadingSeasons
  const currentSeason = isLoadingSeasons
    ? LAST_SKELETON_SEASON
    : seasons.findIndex(({ season }) => season.Id === keptIn(seasonColumn))

  const playListed = (seasonId: string, index: number) => {
    const episode = seasons.find(({ season }) => season.Id === seasonId)
      ?.episodes[index]
    if (episode && !isMissing(episode)) onPlay(episode)
  }

  const reload = () => {
    details.reload()
    loadedSeasons.reload()
  }

  const { focused, startAgain, isFocused } = useFocus({
    group,
    onSelect: ({ group: row, item, index }) => {
      if (item === MAIN && toPlay) playNext(toPlay)
      else if (item === FAVOURITE) void favourite.toggle()
      else if (item === MORE) more.press()
      else playListed(row, index)
    }
  })

  const playNext = (episode: MediaItem) => {
    startAgain()
    onPlay(episode)
  }

  const more = useMoreMenu({
    client,
    title: series ?? listed,
    video: toPlay,
    onPlay: playNext,
    onPlayTrailer: onPlay,
    onWatchedSaved: reload,
    onProblem: showSaveProblem
  })

  return (
    <DetailsPage
      client={client}
      title={series ?? listed}
      dimmed={isBrowsing}
      problem={saveProblem ?? details.problem ?? loadedSeasons.problem}
    >
      <ScrollTrack
        key={isReturning ? 'returning' : 'settled'}
        scrolledBy={scrolledBy(isBrowsing ? currentSeason : null)}
      >
        <DetailsFront
          client={client}
          title={series ?? listed}
          isLoading={details.isLoading}
          bottom={BUTTONS_BOTTOM}
        >
          {series && (
            <DetailsButtons
              video={toPlay}
              isFavourite={favourite.isFavourite}
              isFocused={isFocused}
              more={more}
            />
          )}
        </DetailsFront>
        {isLoadingSeasons ? (
          <SeasonListSkeleton />
        ) : (
          <SeasonList
            client={client}
            seasons={seasons}
            current={currentSeason}
            episodeIn={(season) => keptIn(episodesIn(season))}
            focusedIn={({ season }) =>
              focused?.group === season.Id ? focused.item : null
            }
          />
        )}
      </ScrollTrack>
      {seasons.length > 0 && !isBrowsing && (
        <DownHint height={HINT_HEIGHT} opensNext />
      )}
    </DetailsPage>
  )
}

export { SeriesDetailsScreen }
