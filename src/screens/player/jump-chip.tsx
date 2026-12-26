import { StyleSheet, View } from 'react-native'

import { formatTime } from '@/shared/jellyfin/time.ts'
import { Chip } from '@/shared/ui/chip.tsx'

interface Props {
  readonly total: number
  readonly seconds: number
  readonly bottom: number
}

function JumpChip({ total, seconds, bottom }: Props) {
  const isForward = total > 0
  return (
    <View
      style={[styles.side, isForward ? styles.right : styles.left, { bottom }]}
    >
      <Chip
        icon={isForward ? 'forward' : 'back'}
        text={`${Math.abs(total)} s  ·  ${formatTime(seconds)}`}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  side: { position: 'absolute', top: 0, justifyContent: 'center' },
  left: { left: 120 },
  right: { right: 120 }
})

export { JumpChip }
