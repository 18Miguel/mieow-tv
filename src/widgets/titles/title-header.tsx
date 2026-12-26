import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { TitleLogo } from './title-logo.tsx'

interface HeaderProps {
  readonly name: string
  readonly logoUrl: string | null
  readonly nameLines?: number
  readonly facts: readonly string[]
  readonly children: ReactNode
}

function TitleHeader({
  name,
  logoUrl,
  nameLines = 3,
  facts,
  children
}: HeaderProps) {
  return (
    <View style={styles.header}>
      <TitleLogo
        key={logoUrl}
        name={name}
        logoUrl={logoUrl}
        nameLines={nameLines}
      />
      <Text style={styles.facts} numberOfLines={1}>
        {facts.join('  ·  ')}
      </Text>
      {children}
    </View>
  )
}

interface TextsProps {
  readonly title: Pick<MediaItem, 'Genres' | 'Overview'>
  readonly overviewLines: number
}

function TitleTexts({
  title: { Genres, Overview },
  overviewLines
}: TextsProps) {
  return (
    <>
      {Genres && Genres.length > 0 && (
        <Text style={styles.genres} numberOfLines={1}>
          {Genres.join(', ')}
        </Text>
      )}
      {Overview !== undefined && (
        <Text style={styles.overview} numberOfLines={overviewLines}>
          {Overview}
        </Text>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  header: { width: 1100, gap: 14 },
  facts: { color: theme.text, fontSize: 28, fontWeight: '600' },
  genres: { maxWidth: 1020, color: theme.dim, fontSize: 26 },
  overview: { color: theme.text, fontSize: 26, lineHeight: 36 }
})

export { TitleHeader, TitleTexts }
