import { StyleSheet, View } from 'react-native'

import {
  BUTTON_ROW,
  DetailsButtons,
  FAVOURITE,
  MAIN
} from '@/details/details-buttons.tsx'
import { DetailsPage } from '@/details/details-page.tsx'
import { useFavourite } from '@/details/use-favourite.ts'
import { useItem } from '@/details/use-item.ts'
import { useFocus } from '@/focus/use-focus.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import { canResume, progressOf } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { useBriefly } from '@/ui/use-briefly.ts'

const PROBLEM_SHOWN_MS = 6000
const OVERVIEW_LINES = 5
const BUTTONS_HEIGHT = 106

interface Props {
  readonly client: JellyfinClient
  readonly listed: MediaItem
  readonly onPlay: (film: MediaItem) => void
}

function FilmDetailsScreen({ client, listed, onPlay }: Props) {
  const strings = useStrings()
  const { item: film, problem: loadProblem } = useItem(client, listed.Id)
  const [saveProblem, showSaveProblem] = useBriefly<string>(PROBLEM_SHOWN_MS)
  const favourite = useFavourite(client, film, showSaveProblem)

  const { isFocused } = useFocus({
    group: film ? BUTTON_ROW : { ...BUTTON_ROW, children: [] },
    onSelect: ({ item }) => {
      if (item === MAIN && film) onPlay(film)
      if (item === FAVOURITE) void favourite.toggle()
    }
  })

  return (
    <DetailsPage
      client={client}
      title={film ?? listed}
      overviewLines={OVERVIEW_LINES}
      problem={saveProblem ?? loadProblem}
    >
      {film ? (
        <DetailsButtons
          mainLabel={canResume(film) ? strings.resume : strings.watchNow}
          progress={progressOf(film)}
          isFavourite={favourite.isFavourite}
          isFocused={isFocused}
        />
      ) : (
        <View style={styles.buttonsToCome} />
      )}
    </DetailsPage>
  )
}

const styles = StyleSheet.create({
  buttonsToCome: { height: BUTTONS_HEIGHT }
})

export { FilmDetailsScreen }
