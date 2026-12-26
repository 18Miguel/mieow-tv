import { useState } from 'react'

import { DetailsButtons } from '@/details/details-buttons.tsx'
import { DetailsFront } from '@/details/details-front.tsx'
import { DetailsPage } from '@/details/details-page.tsx'
import { EPISODE_MENU, EpisodeMenu } from '@/details/episode-menu.tsx'
import { useDetailsRows } from '@/details/use-details-rows.ts'
import { useFavourite } from '@/details/use-favourite.ts'
import { useMoreMenu } from '@/details/use-more-menu.tsx'
import { useSeasons, useSeries } from '@/details/use-series.ts'
import { useLayer } from '@/focus/use-layer.ts'
import type { CastPerson } from '@/jellyfin/cast.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import { isMissing } from '@/jellyfin/series.ts'
import type { SimilarTo } from '@/jellyfin/similar.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { useProblem } from '@/ui/use-problem.ts'

interface Props {
  readonly client: JellyfinClient
  readonly similarTo: SimilarTo
  readonly listed: MediaItem
  readonly onPlay: (video: MediaItem) => void
  readonly onOpenTitle: (title: MediaItem) => void
  readonly onOpenPerson: (person: CastPerson) => void
}

function SeriesDetailsScreen({
  client,
  similarTo,
  listed,
  onPlay,
  onOpenTitle,
  onOpenPerson
}: Props) {
  const details = useSeries(client, listed)
  const { series = null, toPlay = null } = details.value ?? {}
  const seasons = useSeasons(client, listed.Id)
  const [saveProblem, showSaveProblem] = useProblem()
  const favourite = useFavourite(client, series, showSaveProblem)
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)

  const episodeMenu = useLayer(EPISODE_MENU)
  const [held, setHeld] = useState<MediaItem | null>(null)

  const below = useDetailsRows({
    client,
    similarTo,
    titleId: listed.Id,
    title: series,
    seasons: seasons.value ?? [],
    isLoading: details.isLoading || seasons.isLoading,
    canPlay: toPlay !== null,
    startsAt: toPlay,
    onMain: () => {
      if (toPlay) playNext(toPlay)
    },
    onFavourite: () => void favourite.toggle(),
    onMore: () => more.press(),
    onEpisode: (episode) => {
      if (!isMissing(episode)) onPlay(episode)
    },
    onHoldEpisode: (episode) => {
      if (isMissing(episode)) return
      setHeld(episode)
      episodeMenu.open()
    },
    onOpenTitle,
    onPlayTitle: (title) => void playTitle(title),
    onOpenPerson
  })

  const playNext = (episode: MediaItem) => {
    below.startAgain()
    onPlay(episode)
  }

  const reload = () => {
    details.reload()
    seasons.reload()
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
      below={below}
      episodeMenu={
        episodeMenu.isOpen &&
        held && (
          <EpisodeMenu
            client={client}
            episode={held}
            onPlay={onPlay}
            onPlayTrailer={onPlay}
            onWatchedSaved={reload}
            onProblem={showSaveProblem}
            onClose={episodeMenu.close}
          />
        )
      }
      problem={saveProblem ?? playProblem ?? details.problem ?? seasons.problem}
    >
      <DetailsFront
        client={client}
        title={series ?? listed}
        isLoading={details.isLoading}
      >
        {series && (
          <DetailsButtons
            video={toPlay}
            isFavourite={favourite.isFavourite}
            isFocused={below.isFocused}
            more={more}
          />
        )}
      </DetailsFront>
    </DetailsPage>
  )
}

export { SeriesDetailsScreen }
