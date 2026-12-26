import {
  DetailsButtons,
  FAVOURITE,
  MAIN,
  MORE,
  buttonRow
} from '@/details/details-buttons.tsx'
import { DetailsFront } from '@/details/details-front.tsx'
import { DetailsPage } from '@/details/details-page.tsx'
import { useFavourite } from '@/details/use-favourite.ts'
import { useFilm } from '@/details/use-film.ts'
import { useMoreMenu } from '@/details/use-more-menu.tsx'
import { versionName } from '@/details/version-options.ts'
import { useFocus } from '@/focus/use-focus.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { useProblem } from '@/ui/use-problem.ts'

interface Props {
  readonly client: JellyfinClient
  readonly listed: MediaItem
  readonly versionId: string | undefined
  readonly onChooseVersion: (versionId: string) => void
  readonly onPlay: (video: MediaItem) => void
}

function FilmDetailsScreen({
  client,
  listed,
  versionId,
  onChooseVersion,
  onPlay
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

  const { isFocused } = useFocus({
    group: {
      kind: 'column',
      name: 'film-details',
      children: film ? [buttonRow(true)] : []
    },
    onSelect: ({ item }) => {
      if (item === MAIN && film) onPlay(film)
      if (item === FAVOURITE) void favourite.toggle()
      if (item === MORE) more.press()
    }
  })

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

  return (
    <DetailsPage
      client={client}
      title={film ?? listed}
      problem={saveProblem ?? loadProblem}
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
            isFocused={isFocused}
            more={more}
          />
        )}
      </DetailsFront>
    </DetailsPage>
  )
}

export { FilmDetailsScreen }
