import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { DownHint } from '@/shared/ui/down-hint.tsx'
import { glass } from '@/shared/ui/glass.ts'

import {
  CARD_HEIGHT,
  CARD_PADDING,
  CONTROLS_BOTTOM
} from './controls-layout.ts'
import { type Place, Slide } from './slide.tsx'

interface Props {
  readonly place: Place
  readonly hasNext: boolean
  readonly children: ReactNode
}

function Card({ place, hasNext, children }: Props) {
  return (
    <Slide place={place}>
      <View style={styles.card}>{children}</View>
      {hasNext && <DownHint height={CONTROLS_BOTTOM} opensNext />}
    </Slide>
  )
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    right: 80,
    bottom: CONTROLS_BOTTOM,
    left: 80,
    height: CARD_HEIGHT,
    padding: CARD_PADDING,
    borderRadius: 32,
    ...glass
  }
})

export { Card }
