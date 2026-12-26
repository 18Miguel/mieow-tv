import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { JellyfinClient } from './jellyfin/client.ts';
import type { Session } from './jellyfin/types.ts';
import { SignInScreen } from './screens/sign-in-screen.tsx';
import { SignedInScreens } from './screens/signed-in-screens.tsx';
import { loadStored, saveStored } from './session-store.ts';
import { theme } from './ui/theme.ts';

export function App() {
  const [stored, setStored] = useState(loadStored);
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
      ) : (
        <SignedInScreens client={client} onSignedOut={() => setSession(null)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: theme.background } });
