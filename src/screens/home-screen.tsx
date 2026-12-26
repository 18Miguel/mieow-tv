import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocus } from '../focus/use-focus.ts';
import { type JellyfinClient, JellyfinError } from '../jellyfin/client.ts';
import type { MediaItem } from '../jellyfin/types.ts';
import { POSTER, PosterRow } from '../ui/poster-row.tsx';
import { theme } from '../ui/theme.ts';

const LATEST_FILMS = 'latest-films';

interface Props {
  readonly client: JellyfinClient;
  readonly onPlay: (item: MediaItem) => void;
  readonly onSignedOut: () => void;
}

export function HomeScreen({ client, onPlay, onSignedOut }: Props) {
  const [films, setFilms] = useState<readonly MediaItem[]>([]);
  const [message, setMessage] = useState('Loading…');

  useEffect(() => {
    let active = true;
    client.latestMovies().then(
      (movies) => {
        if (!active) return;
        setFilms(movies);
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

  const { focused, isFocused } = useFocus({
    group: { kind: 'row', name: LATEST_FILMS, children: films.map(({ Id }) => Id) },
    onSelect: ({ index }) => onPlay(films[index]!),
  });

  const current = focused ? films[focused.index] : undefined;
  return (
    <View style={styles.page}>
      <Text style={styles.title}>{current?.Name ?? 'MiEOW TV'}</Text>
      <Text style={styles.detail}>{message || String(current?.ProductionYear ?? '')}</Text>
      <Text style={styles.heading}>Latest films</Text>
      <View style={styles.row}>
        {focused && (
          <PosterRow
            posters={films.map((film) => ({
              id: film.Id,
              name: film.Name,
              uri: client.posterUrl(film, POSTER.height),
            }))}
            index={focused.index}
            isFocused={(id) => isFocused(LATEST_FILMS, id)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', padding: 80 },
  title: { color: theme.text, fontSize: 64, fontWeight: '700' },
  detail: { color: theme.dim, fontSize: 28, marginBottom: 80 },
  heading: { color: theme.text, fontSize: 32, marginBottom: 20 },
  row: { height: POSTER.height + 12 },
});
