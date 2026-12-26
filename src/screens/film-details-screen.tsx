import {
  DetailsButtons,
  FAVOURITE,
  MAIN,
  buttonRow
} from '@/details/details-buttons.tsx'
import { DetailsFront } from '@/details/details-front.tsx'
import { DetailsPage } from '@/details/details-page.tsx'
import { useFavourite } from '@/details/use-favourite.ts'
import { useFilm } from '@/details/use-film.ts'
import { useFocus } from '@/focus/use-focus.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useProblem } from '@/ui/use-problem.ts'

interface Props {
  readonly client: JellyfinClient
  readonly listed: MediaItem
  readonly onPlay: (film: MediaItem) => void
}

function FilmDetailsScreen({ client, listed, onPlay }: Props) {
  const {
    value: film,
    problem: loadProblem,
    isLoading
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
    }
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
        isLoading={isLoading}
      >
        {film && (
          <DetailsButtons
            video={film}
            isFavourite={favourite.isFavourite}
            isFocused={isFocused}
          />
        )}
      </DetailsFront>
    </DetailsPage>
  )
}

export { FilmDetailsScreen }
