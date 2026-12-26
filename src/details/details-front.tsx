import type { ReactNode } from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats } from '@/language/language-context.ts'
import { factsAbout } from '@/titles/facts.ts'
import { BUTTONS_BOTTOM } from '@/titles/row-scroll.ts'
import { TitleHeader, TitleTexts } from '@/titles/title-header.tsx'
import { LOGO } from '@/titles/title-logo.tsx'

import { ButtonsSkeleton, TextsSkeleton } from './details-skeletons.tsx'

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
      <TitleHeader
        name={title.Name}
        logoUrl={client.logoUrl(title, LOGO.height)}
        facts={facts}
      >
        {isLoading ? (
          <TextsSkeleton />
        ) : (
          <TitleTexts title={title} overviewLines={OVERVIEW_LINES} />
        )}
      </TitleHeader>
      {isLoading ? <ButtonsSkeleton /> : children}
    </View>
  )
}

const styles = StyleSheet.create({
  front: {
    justifyContent: 'flex-end',
    paddingHorizontal: 80,
    paddingBottom: BUTTONS_BOTTOM
  }
})

export { DetailsFront }
