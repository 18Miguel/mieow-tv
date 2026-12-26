import { Animated, StyleSheet } from 'react-native'

import { useGlide } from '@/shared/ui/use-glide.ts'
import { useLasting } from '@/shared/ui/use-lasting.ts'

import { type PlayState, StateDisc } from './state-disc.tsx'

const SIZE = 168
const HOLD_MS = 600
const FADE_MS = 250
const FLASH_MS = HOLD_MS + FADE_MS

interface Props {
  readonly state: PlayState
}

function PlayStateFlash({ state }: Props) {
  const isLeaving = useLasting(true, HOLD_MS)
  const opacity = useGlide(isLeaving ? 0 : 1, FADE_MS)
  return (
    <Animated.View style={[styles.centre, { opacity }]}>
      <StateDisc state={state} size={SIZE} />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  centre: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center'
  }
})

export { FLASH_MS, PlayStateFlash }
