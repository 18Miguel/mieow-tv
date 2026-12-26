import type { ReactNode } from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats } from '@/language/language-context.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { ButtonsSkeleton, TextsSkeleton } from './details-skeletons.tsx'
import { factsAbout } from './facts.ts'
import { BUTTONS_BOTTOM } from './row-scroll.ts'
import { LOGO, TitleLogo } from './title-logo.tsx'

const OVERVIEW_LINES = 5

interface Props {
  readonly client: Pick<JellyfinClient, 'logoUrl'>
  readonly title: MediaItem
  readonly versionName?: string | null
  readonly isLoading: boolean
  readonly children: ReactNode
}

function DetailsFront({
  client,
  title,
  versionName = null,
  isLoading,
  children
}: Props) {
  const { height } = useWindowDimensions()
  const facts = [
    ...factsAbout(title, useFormats()),
    ...(versionName === null ? [] : [versionName])
  ]
  return (
    <View style={[styles.front, { height }]}>
      <View style={styles.header}>
        <TitleLogo
          name={title.Name}
          logoUrl={client.logoUrl(title, LOGO.height)}
        />
        <Text style={styles.facts} numberOfLines={1}>
          {facts.join('  ·  ')}
        </Text>
        {isLoading ? <TextsSkeleton /> : <Texts {...title} />}
      </View>
      {isLoading ? <ButtonsSkeleton /> : children}
    </View>
  )
}

function Texts({ Genres, Overview }: Pick<MediaItem, 'Genres' | 'Overview'>) {
  return (
    <>
      {Genres && Genres.length > 0 && (
        <Text style={styles.genres} numberOfLines={1}>
          {Genres.join(', ')}
        </Text>
      )}
      {Overview !== undefined && (
        <Text style={styles.overview} numberOfLines={OVERVIEW_LINES}>
          {Overview}
        </Text>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  front: {
    justifyContent: 'flex-end',
    paddingHorizontal: 80,
    paddingBottom: BUTTONS_BOTTOM
  },
  header: { width: 1100, gap: 14 },
  facts: { color: theme.text, fontSize: 28, fontWeight: '600' },
  genres: { color: theme.dim, fontSize: 26 },
  overview: { color: theme.text, fontSize: 26, lineHeight: 36 }
})

export { DetailsFront }
