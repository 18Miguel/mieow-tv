import { FocusProvider } from '@/focus/focus-context.ts'
import { useScreenStack } from '@/focus/use-screen-stack.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { HomeScreen } from './home-screen.tsx'
import { PlayerScreen } from './player-screen.tsx'

type Screen =
  | { readonly kind: 'home' }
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

  return (
    <FocusProvider value={focusState}>
      {screen.kind === 'player' ? (
        <PlayerScreen
          key={`${depth} ${screen.item.Id}`}
          client={client}
          item={screen.item}
          onPlay={(item) => replaceScreen({ kind: 'player', item })}
          onClose={closeScreen}
        />
      ) : (
        <HomeScreen
          key={depth}
          client={client}
          onPlay={(item) => openScreen({ kind: 'player', item })}
          onSignedOut={onSignedOut}
        />
      )}
    </FocusProvider>
  )
}

export { SignedInScreens }
