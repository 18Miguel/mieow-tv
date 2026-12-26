import { StyleSheet, View } from 'react-native'

import { Bone, Skeleton } from '@/shared/ui/skeleton.tsx'

import { BUTTONS_HEIGHT, ROOM_ABOVE_BUTTONS } from './row-scroll.ts'

const LINE = 22
const LINE_WIDTHS = [1080, 1040, 1100, 620]
const BUTTON_HEIGHT = 68
const BUTTON_WIDTHS = {
  main: 200,
  favourite: BUTTON_HEIGHT,
  more: BUTTON_HEIGHT
}

function TextsSkeleton() {
  return (
    <Skeleton style={styles.texts}>
      <Bone width={360} height={LINE} />
      {LINE_WIDTHS.map((width) => (
        <Bone key={width} width={width} height={LINE} />
      ))}
    </Skeleton>
  )
}

function ButtonsSkeleton() {
  return (
    <View style={styles.buttons}>
      <Skeleton style={styles.row}>
        {Object.entries(BUTTON_WIDTHS).map(([button, width]) => (
          <Bone
            key={button}
            width={width}
            height={BUTTON_HEIGHT}
            radius={BUTTON_HEIGHT / 2}
          />
        ))}
      </Skeleton>
    </View>
  )
}

const styles = StyleSheet.create({
  texts: { gap: 14, paddingVertical: 4 },
  buttons: {
    height: BUTTONS_HEIGHT,
    marginTop: ROOM_ABOVE_BUTTONS,
    justifyContent: 'center'
  },
  row: { flexDirection: 'row', gap: 24 }
})

export { ButtonsSkeleton, TextsSkeleton }
