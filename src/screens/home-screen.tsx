import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useTVEventHandler } from 'react-native';
import { type JellyfinClient, JellyfinError } from '../jellyfin/client.ts';
import type { MediaItem } from '../jellyfin/types.ts';
import { theme } from '../ui/theme.ts';

const POSTER = { width: 240, height: 360 };
const GAP = 28;
const STEP = POSTER.width + GAP;

interface Props {
  readonly client: JellyfinClient;
  readonly onPlay: (item: MediaItem) => void;
  readonly onSignedOut: () => void;
}

export function HomeScreen({ client, onPlay, onSignedOut }: Props) {
  const [items, setItems] = useState<readonly MediaItem[] | null>(null);
  const [message, setMessage] = useState('Loading…');
  const [focused, setFocused] = useState(0);
  const list = useRef<FlatList<MediaItem>>(null);

  useEffect(() => {
    let active = true;
    client.latestMovies().then(
      (movies) => {
        if (!active) return;
        setItems(movies);
        setMessage(movies.length === 0 ? 'No films on this server yet.' : '');
      },
      (error: unknown) => {
        if (!active) return;
        if (error instanceof JellyfinError && error.status === 401) onSignedOut();
        else setMessage(`Could not load your films. ${String(error)}`);
      },
    );
    return () => {
      active = false;
    };
  }, [client]);

  useTVEventHandler(({ eventType }) => {
    if (!items || items.length === 0) return;
    if (eventType === 'select') return onPlay(items[focused]!);
    const step = eventType === 'right' ? 1 : eventType === 'left' ? -1 : 0;
    const next = Math.min(items.length - 1, Math.max(0, focused + step));
    if (next === focused) return;
    setFocused(next);
    list.current?.scrollToOffset({ offset: Math.max(0, (next - 1) * STEP), animated: true });
  });

  const current = items?.[focused];
  return (
    <View style={styles.page}>
      <Text style={styles.title}>{current?.Name ?? 'MiEOW TV'}</Text>
      <Text style={styles.detail}>{message || String(current?.ProductionYear ?? '')}</Text>
      <Text style={styles.heading}>Latest films</Text>
      <FlatList
        ref={list}
        horizontal
        data={items ?? []}
        extraData={focused}
        keyExtractor={(item) => item.Id}
        getItemLayout={(_, index) => ({ length: STEP, offset: STEP * index, index })}
        showsHorizontalScrollIndicator={false}
        style={styles.row}
        renderItem={({ item, index }) => {
          const uri = client.posterUrl(item, POSTER.height);
          return (
            <View style={[styles.poster, index === focused && styles.focused]}>
              {uri ? (
                <Image source={{ uri }} style={styles.image} contentFit="cover" />
              ) : (
                <Text style={styles.fallback}>{item.Name}</Text>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', padding: 80 },
  title: { color: theme.text, fontSize: 64, fontWeight: '700' },
  detail: { color: theme.dim, fontSize: 28, marginBottom: 80 },
  heading: { color: theme.text, fontSize: 32, marginBottom: 20 },
  row: { height: POSTER.height + 12, flexGrow: 0 },
  poster: {
    ...POSTER,
    marginRight: GAP,
    borderRadius: theme.radius,
    borderWidth: 5,
    borderColor: 'transparent',
    backgroundColor: theme.surface,
    overflow: 'hidden',
  },
  focused: { borderColor: theme.accent },
  image: { flex: 1 },
  fallback: { color: theme.text, fontSize: 24, padding: 16 },
});
