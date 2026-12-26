import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { JellyfinClient, JellyfinError, normalizeServer } from '../jellyfin/client.ts';
import type { Session } from '../jellyfin/types.ts';
import { theme } from '../ui/theme.ts';

const POLL_MS = 3000;

interface Pending {
  readonly client: JellyfinClient;
  readonly code: string;
  readonly secret: string;
}

interface Props {
  readonly deviceId: string;
  readonly onSignedIn: (session: Session) => void;
}

export function SignInScreen({ deviceId, onSignedIn }: Props) {
  const [address, setAddress] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [message, setMessage] = useState('');

  const connect = async () => {
    if (address.trim() === '') return;
    setMessage('Connecting…');
    try {
      const client = new JellyfinClient(normalizeServer(address), deviceId);
      const { Code, Secret } = await client.startQuickConnect();
      setPending({ client, code: Code, secret: Secret });
      setMessage('');
    } catch (error) {
      setMessage(
        error instanceof JellyfinError && error.status === 401
          ? 'Quick Connect is turned off on this server.'
          : `Could not reach the server. ${String(error)}`,
      );
    }
  };

  useEffect(() => {
    if (!pending) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const session = await pending.client.finishQuickConnect(pending.secret);
        if (!active) return;
        if (session) return onSignedIn(session);
      } catch (error) {
        if (!active) return;
        const codeExpired = error instanceof JellyfinError;
        if (codeExpired) {
          setPending(null);
          setMessage('The code expired. Try again.');
          return;
        }
      }
      timer = setTimeout(poll, POLL_MS);
    };
    timer = setTimeout(poll, POLL_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pending]);

  return (
    <View style={styles.page}>
      <Text style={styles.title}>MiEOW TV</Text>
      {pending ? (
        <>
          <Text style={styles.hint}>In Jellyfin, open your profile, then Quick Connect, and enter</Text>
          <Text style={styles.code}>{pending.code}</Text>
        </>
      ) : (
        <>
          <Text style={styles.hint}>Your Jellyfin server</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            onSubmitEditing={connect}
            placeholder="192.168.1.10:8096"
            placeholderTextColor={theme.dim}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            submitBehavior="submit"
            returnKeyType="go"
            autoFocus
          />
        </>
      )}
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  title: { color: theme.text, fontSize: 72, fontWeight: '700' },
  hint: { color: theme.dim, fontSize: 30 },
  code: { color: theme.text, fontSize: 120, fontWeight: '700', letterSpacing: 16 },
  input: {
    width: 800,
    padding: 24,
    borderRadius: theme.radius,
    backgroundColor: theme.surface,
    color: theme.text,
    fontSize: 36,
  },
  message: { color: theme.dim, fontSize: 26, minHeight: 36 },
});
