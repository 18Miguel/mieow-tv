import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats } from '@/language/language-context.ts'
import { Notice } from '@/ui/notice.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { BACKDROP_HEIGHT, Backdrop } from './backdrop.tsx'
import { factsAbout } from './facts.ts'
import { LOGO, TitleLogo } from './title-logo.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'backdropUrl' | 'logoUrl'>
  readonly title: MediaItem
  readonly overviewLines: number
  readonly problem: string | null
  readonly children: ReactNode
}

function DetailsPage({
  client,
  title,
  overviewLines,
  problem,
  children
}: Props) {
  const facts = factsAbout(title, useFormats())
  return (
    <View style={styles.page}>
      <Backdrop url={client.backdropUrl(title, BACKDROP_HEIGHT)} />
      <View style={styles.header}>
        <TitleLogo
          name={title.Name}
          logoUrl={client.logoUrl(title, LOGO.height)}
        />
        <Text style={styles.facts} numberOfLines={1}>
          {facts.join('  ·  ')}
        </Text>
        {title.Genres && title.Genres.length > 0 && (
          <Text style={styles.genres} numberOfLines={1}>
            {title.Genres.join(', ')}
          </Text>
        )}
        {title.Overview !== undefined && (
          <Text style={styles.overview} numberOfLines={overviewLines}>
            {title.Overview}
          </Text>
        )}
      </View>
      {children}
      {problem !== null && <Notice text={problem} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', padding: 80 },
  header: { width: 1100, gap: 14 },
  facts: { color: theme.text, fontSize: 28, fontWeight: '600' },
  genres: { color: theme.dim, fontSize: 26 },
  overview: { color: theme.text, fontSize: 26, lineHeight: 36 }
})

export { DetailsPage }
