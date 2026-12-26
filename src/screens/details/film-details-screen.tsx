import type { CastPerson } from '@/shared/jellyfin/cast.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { SimilarTo } from '@/shared/jellyfin/similar.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { useMessage } from '@/shared/ui/use-message.ts'
import { usePlayTitle } from '@/widgets/titles/use-play-title.ts'

import { DetailsButtons } from './details-buttons.tsx'
import { DetailsFront } from './details-front.tsx'
import { DetailsPage } from './details-page.tsx'
import { useDetailsRows } from './use-details-rows.ts'
import { useFavourite } from './use-favourite.ts'
import { useFilm } from './use-film.ts'
import { useMoreMenu } from './use-more-menu.tsx'
import { versionName } from './version-options.ts'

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
  const [saveProblem, showSaveProblem] = useMessage()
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
