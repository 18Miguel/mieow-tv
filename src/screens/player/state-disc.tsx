import { StyleSheet, View } from 'react-native'

import { glassAlone } from '@/shared/ui/glass.ts'
import { Icon } from '@/shared/ui/icon.tsx'
import { theme } from '@/shared/ui/theme.ts'

const ICON_SCALE = 0.53

type PlayState = 'play' | 'pause'

interface Props {
  readonly state: PlayState
  readonly size: number
}

function StateDisc({ state, size }: Props) {
  return (
    <View
      style={[
        styles.disc,
        { width: size, height: size, borderRadius: size / 2 }
      ]}
    >
      <Icon
        name={state}
        size={Math.round(size * ICON_SCALE)}
        color={theme.text}
        filled
      />
    </View>
  )
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center', ...glassAlone }
})

export { StateDisc, type PlayState }
