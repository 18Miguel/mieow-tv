import { StyleSheet, View } from 'react-native'

import { Button } from '@/shared/ui/button.tsx'

import { CONTROLS_GAP, CONTROLS_HEIGHT } from './controls-layout.ts'

interface Offer {
  readonly label: string
  readonly press: () => void
}

interface Props {
  readonly label: string
  readonly focused: boolean
}

function OfferButton({ label, focused }: Props) {
  return (
    <View style={styles.place}>
      <Button look="alone" icon="skip" label={label} focused={focused} />
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    position: 'absolute',
    right: 80,
    bottom: CONTROLS_HEIGHT + CONTROLS_GAP,
    marginRight: -7
  }
})

export { OfferButton, type Offer }
