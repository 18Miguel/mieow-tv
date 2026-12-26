import { useVersions } from '@/details/use-versions.ts'
import { FocusProvider } from '@/focus/focus-context.ts'
import { useScreenStack } from '@/focus/use-screen-stack.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import { isSeries } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { FilmDetailsScreen } from './film-details-screen.tsx'
import { HomeScreen } from './home-screen.tsx'
import { PlayerScreen } from './player-screen.tsx'
import { SeriesDetailsScreen } from './series-details-screen.tsx'

type Screen =
  | { readonly kind: 'home' }
  | { readonly kind: 'film'; readonly title: MediaItem }
  | { readonly kind: 'series'; readonly title: MediaItem }
  | { readonly kind: 'player'; readonly item: MediaItem }

const detailsOf = (title: MediaItem): Screen => ({
  kind: isSeries(title) ? 'series' : 'film',
  title
})

interface Props {
  readonly client: JellyfinClient
  readonly onSignedOut: () => void
}

function SignedInScreens({ client, onSignedOut }: Props) {
  const { screen, depth, focusState, openScreen, replaceScreen, closeScreen } =
    useScreenStack<Screen>({
      kind: 'home'
    })
  const { versionOf, chooseVersion } = useVersions()
  const play = (item: MediaItem) => openScreen({ kind: 'player', item })

  const shown = () => {
    switch (screen.kind) {
      case 'home':
        return (
          <HomeScreen
            key={depth}
            client={client}
            onOpen={(title) => openScreen(detailsOf(title))}
            onPlay={play}
            onSignedOut={onSignedOut}
          />
        )
      case 'film':
        return (
          <FilmDetailsScreen
            key={`${depth} ${screen.title.Id}`}
            client={client}
            listed={screen.title}
            versionId={versionOf(screen.title.Id)}
            onChooseVersion={(versionId) =>
              chooseVersion(screen.title.Id, versionId)
            }
            onPlay={play}
          />
        )
      case 'series':
        return (
          <SeriesDetailsScreen
            key={`${depth} ${screen.title.Id}`}
            client={client}
            listed={screen.title}
            onPlay={play}
          />
        )
      case 'player':
        return (
          <PlayerScreen
            key={`${depth} ${screen.item.Id}`}
            client={client}
            item={screen.item}
            versionId={versionOf(screen.item.Id)}
            onChooseSimilar={(item) =>
              replaceScreen(
                isSeries(item) ? detailsOf(item) : { kind: 'player', item }
              )
            }
            onClose={closeScreen}
          />
        )
    }
  }

  return <FocusProvider value={focusState}>{shown()}</FocusProvider>
}

export { SignedInScreens }
