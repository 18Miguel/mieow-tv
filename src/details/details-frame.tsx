import type { ReactNode } from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'

import type { MediaItem } from '@/jellyfin/types.ts'
import { BUTTONS_BOTTOM } from '@/titles/row-scroll.ts'
import { TitleHeader, TitleTexts } from '@/titles/title-header.tsx'

import { ButtonsSkeleton, TextsSkeleton } from './details-skeletons.tsx'

const OVERVIEW_LINES = 5

interface Props {
  readonly name: string
  readonly logoUrl: string | null
  readonly facts: readonly string[]
  readonly texts: Pick<MediaItem, 'Genres' | 'Overview'>
  readonly isLoading: boolean
  readonly children: ReactNode
}

function DetailsFrame({
  name,
  logoUrl,
  facts,
  texts,
  isLoading,
  children
}: Props) {
  const { height } = useWindowDimensions()
  return (
    <View style={[styles.front, { height }]}>
      <TitleHeader name={name} logoUrl={logoUrl} facts={facts}>
        {isLoading ? (
          <TextsSkeleton />
        ) : (
          <TitleTexts title={texts} overviewLines={OVERVIEW_LINES} />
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

export { DetailsFrame }
