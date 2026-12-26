import { FocusProvider } from '@/focus/focus-context.ts'
import { useScreenStack } from '@/focus/use-screen-stack.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { FilmDetailsScreen } from './film-details-screen.tsx'
import { HomeScreen } from './home-screen.tsx'
import { PlayerScreen } from './player-screen.tsx'

type Screen =
  | { readonly kind: 'home' }
  | { readonly kind: 'film'; readonly item: MediaItem }
  | { readonly kind: 'player'; readonly item: MediaItem }

interface Props {
  readonly client: JellyfinClient
  readonly onSignedOut: () => void
}

function SignedInScreens({ client, onSignedOut }: Props) {
  const { screen, depth, focusState, openScreen, replaceScreen, closeScreen } =
    useScreenStack<Screen>({
      kind: 'home'
    })
  const play = (item: MediaItem) => openScreen({ kind: 'player', item })

  const shown = () => {
    switch (screen.kind) {
      case 'home':
        return (
          <HomeScreen
            key={depth}
            client={client}
            onOpen={(item) => openScreen({ kind: 'film', item })}
            onPlay={play}
            onSignedOut={onSignedOut}
          />
        )
      case 'film':
        return (
          <FilmDetailsScreen
            key={`${depth} ${screen.item.Id}`}
            client={client}
            listed={screen.item}
            onPlay={play}
          />
        )
      case 'player':
        return (
          <PlayerScreen
            key={`${depth} ${screen.item.Id}`}
            client={client}
            item={screen.item}
            onPlay={(item) => replaceScreen({ kind: 'player', item })}
            onClose={closeScreen}
          />
        )
    }
  }

  return <FocusProvider value={focusState}>{shown()}</FocusProvider>
}

export { SignedInScreens }
