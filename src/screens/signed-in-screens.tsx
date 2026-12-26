import { useMemo } from 'react'

import { useVersions } from '@/details/use-versions.ts'
import { FocusProvider } from '@/focus/focus-context.ts'
import { useScreenStack } from '@/focus/use-screen-stack.ts'
import type { CastPerson } from '@/jellyfin/cast.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { UsedTracks } from '@/jellyfin/kept-tracks.ts'
import { isSeries } from '@/jellyfin/series.ts'
import { rememberSimilar } from '@/jellyfin/similar.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { FilmDetailsScreen } from './film-details-screen.tsx'
import { HomeScreen } from './home-screen.tsx'
import { PersonScreen } from './person-screen.tsx'
import { PlayerScreen } from './player-screen.tsx'
import { SeriesDetailsScreen } from './series-details-screen.tsx'

const SIMILAR_SHOWN = 20

type Screen =
  | { readonly kind: 'home' }
  | { readonly kind: 'film'; readonly title: MediaItem }
  | { readonly kind: 'series'; readonly title: MediaItem }
  | { readonly kind: 'person'; readonly person: CastPerson }
  | {
      readonly kind: 'player'
      readonly item: MediaItem
      readonly tracksToKeep?: UsedTracks
    }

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
  const similarTo = useMemo(
    () => rememberSimilar(client, SIMILAR_SHOWN),
    [client]
  )
  const play = (item: MediaItem) => openScreen({ kind: 'player', item })
  const openTitle = (title: MediaItem) => openScreen(detailsOf(title))
  const openPerson = (person: CastPerson) =>
    openScreen({ kind: 'person', person })

  const shown = () => {
    switch (screen.kind) {
      case 'home':
        return (
          <HomeScreen
            key={depth}
            client={client}
            onOpen={openTitle}
            onPlay={play}
            onSignedOut={onSignedOut}
          />
        )
      case 'film':
        return (
          <FilmDetailsScreen
            key={`${depth} ${screen.title.Id}`}
            client={client}
            similarTo={similarTo}
            listed={screen.title}
            onOpenTitle={openTitle}
            onOpenPerson={openPerson}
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
            similarTo={similarTo}
            listed={screen.title}
            onOpenTitle={openTitle}
            onOpenPerson={openPerson}
            onPlay={play}
          />
        )
      case 'person':
        return (
          <PersonScreen
            key={`${depth} ${screen.person.id}`}
            client={client}
            person={screen.person}
            onOpen={openTitle}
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
            tracksToKeep={screen.tracksToKeep}
            onPlayNext={(item, tracksToKeep) =>
              replaceScreen({ kind: 'player', item, tracksToKeep })
            }
            onClose={closeScreen}
          />
        )
    }
  }

  return <FocusProvider value={focusState}>{shown()}</FocusProvider>
}

export { SignedInScreens }
