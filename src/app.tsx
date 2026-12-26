import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { JellyfinClient } from './jellyfin/client.ts';
import type { MediaItem, Session } from './jellyfin/types.ts';
import { HomeScreen } from './screens/home-screen.tsx';
import { PlayerScreen } from './screens/player-screen.tsx';
import { SignInScreen } from './screens/sign-in-screen.tsx';
import { loadStored, saveStored } from './session-store.ts';
import { theme } from './ui/theme.ts';

export function App() {
  const [stored, setStored] = useState(loadStored);
  const [playing, setPlaying] = useState<MediaItem | null>(null);
  const { deviceId, session } = stored;
  const client = useMemo(
    () => (session ? new JellyfinClient(session.server, deviceId, session) : null),
    [deviceId, session],
  );

  const setSession = (next: Session | null) => {
    const value = { deviceId, session: next };
    saveStored(value);
    setStored(value);
  };

  return (
    <View style={styles.root}>
      {client === null ? (
        <SignInScreen deviceId={deviceId} onSignedIn={setSession} />
      ) : playing ? (
        <PlayerScreen client={client} item={playing} onClose={() => setPlaying(null)} />
      ) : (
        <HomeScreen client={client} onPlay={setPlaying} onSignedOut={() => setSession(null)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: theme.background } });
