import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useFocus } from '@/focus/use-focus.ts'
import { type JellyfinClient, JellyfinError } from '@/jellyfin/client.ts'
import { progressOf } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'
import { PosterRow } from '@/ui/poster-row.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const LATEST_FILMS = 'latest-films'
const POSTER = { width: 240, height: 360 }

interface Props {
  readonly client: JellyfinClient
  readonly onOpen: (item: MediaItem) => void
  readonly onPlay: (item: MediaItem) => void
  readonly onSignedOut: () => void
}

function HomeScreen({ client, onOpen, onPlay, onSignedOut }: Props) {
  const strings = useStrings()
  const [films, setFilms] = useState<readonly MediaItem[]>([])
  const [message, setMessage] = useState(strings.loading)

  useEffect(() => {
    let active = true
    client.latestMovies().then(
      (movies) => {
        if (!active) return
        setFilms(movies)
        setMessage(movies.length === 0 ? strings.noFilms : '')
      },
      (error: unknown) => {
        if (!active) return
        if (error instanceof JellyfinError && error.status === 401)
          onSignedOut()
        else
          setMessage(`${strings.filmsNotLoaded} ${problemText(error, strings)}`)
      }
    )
    return () => {
      active = false
    }
  }, [client])

  const { focused, isFocused } = useFocus({
    group: {
      kind: 'row',
      name: LATEST_FILMS,
      children: films.map(({ Id }) => Id)
    },
    onSelect: ({ index }) => onOpen(films[index]!),
    onPlay: ({ index }) => onPlay(films[index]!)
  })

  const current = focused ? films[focused.index] : undefined
  return (
    <View style={styles.page}>
      <Text style={styles.title}>{current?.Name ?? 'MiEOW TV'}</Text>
      <Text style={styles.detail}>
        {message || String(current?.ProductionYear ?? '')}
      </Text>
      <Text style={styles.heading}>{strings.latestFilms}</Text>
      <View style={styles.row}>
        {focused && (
          <PosterRow
            size={POSTER}
            posters={films.map((film) => ({
              id: film.Id,
              name: film.Name,
              uri: client.posterUrl(film, POSTER.height),
              progress: progressOf(film)
            }))}
            index={focused.index}
            isFocused={(id) => isFocused(LATEST_FILMS, id)}
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', padding: 80 },
  title: { color: theme.text, fontSize: 64, fontWeight: '700' },
  detail: { color: theme.dim, fontSize: 28, marginBottom: 80 },
  heading: { color: theme.text, fontSize: 32, marginBottom: 20 },
  row: { height: POSTER.height + 12 }
})

export { HomeScreen }
