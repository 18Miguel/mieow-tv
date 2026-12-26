import { DetailsButtons } from '@/details/details-buttons.tsx'
import { DetailsFront } from '@/details/details-front.tsx'
import { DetailsPage } from '@/details/details-page.tsx'
import { useDetailsRows } from '@/details/use-details-rows.ts'
import { useFavourite } from '@/details/use-favourite.ts'
import { useFilm } from '@/details/use-film.ts'
import { useMoreMenu } from '@/details/use-more-menu.tsx'
import { versionName } from '@/details/version-options.ts'
import type { CastPerson } from '@/jellyfin/cast.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { SimilarTo } from '@/jellyfin/similar.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { usePlayTitle } from '@/titles/use-play-title.ts'
import { useProblem } from '@/ui/use-problem.ts'

interface Props {
  readonly client: JellyfinClient
  readonly similarTo: SimilarTo
  readonly listed: MediaItem
  readonly versionId: string | undefined
  readonly onChooseVersion: (versionId: string) => void
  readonly onPlay: (video: MediaItem) => void
  readonly onOpenTitle: (title: MediaItem) => void
  readonly onOpenPerson: (person: CastPerson) => void
}

function FilmDetailsScreen({
  client,
  similarTo,
  listed,
  versionId,
  onChooseVersion,
  onPlay,
  onOpenTitle,
  onOpenPerson
}: Props) {
  const strings = useStrings()
  const {
    value: film,
    problem: loadProblem,
    isLoading,
    reload
  } = useFilm(client, listed.Id)
  const [saveProblem, showSaveProblem] = useProblem()
  const favourite = useFavourite(client, film, showSaveProblem)
  const { playTitle, problem: playProblem } = usePlayTitle(client, onPlay)
  const more = useMoreMenu({
    client,
    title: film ?? listed,
    video: film,
    versionId,
    onChooseVersion,
    onPlay,
    onPlayTrailer: onPlay,
    onWatchedSaved: reload,
    onProblem: showSaveProblem
  })
  const below = useDetailsRows({
    client,
    similarTo,
    titleId: listed.Id,
    title: film,
    isLoading,
    canPlay: true,
    onMain: () => {
      if (film) onPlay(film)
    },
    onFavourite: () => void favourite.toggle(),
    onMore: more.press,
    onOpenTitle,
    onPlayTitle: (title) => void playTitle(title),
    onOpenPerson
  })

  return (
    <DetailsPage
      client={client}
      title={film ?? listed}
      below={below}
      problem={saveProblem ?? playProblem ?? loadProblem}
    >
      <DetailsFront
        client={client}
        title={film ?? listed}
        versionName={versionName(film?.MediaSources ?? [], versionId, strings)}
        isLoading={isLoading}
      >
        {film && (
          <DetailsButtons
            video={film}
            isFavourite={favourite.isFavourite}
            isFocused={below.isFocused}
            more={more}
          />
        )}
      </DetailsFront>
    </DetailsPage>
  )
}

export { FilmDetailsScreen }
