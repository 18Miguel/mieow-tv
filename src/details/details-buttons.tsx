import { StyleSheet, View } from 'react-native'

import type { FocusGroup } from '@/focus/moves.ts'
import type { Progress } from '@/jellyfin/progress.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'
import { RING } from '@/ui/glass-pill.tsx'
import { ProgressBar } from '@/ui/progress-bar.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const BUTTONS = 'details-buttons'
const MAIN = 'main'
const FAVOURITE = 'favourite'

const BUTTON_ROW: FocusGroup = {
  kind: 'row',
  name: BUTTONS,
  children: [MAIN, FAVOURITE]
}

interface Props {
  readonly mainLabel: string
  readonly progress: Progress | null
  readonly isFavourite: boolean
  readonly isFocused: (group: string, item: string) => boolean
}

function DetailsButtons({
  mainLabel,
  progress,
  isFavourite,
  isFocused
}: Props) {
  const strings = useStrings()
  const formats = useFormats()
  return (
    <>
      {progress && (
        <View style={styles.progress}>
          <View style={styles.bar}>
            <ProgressBar fraction={progress.fraction} />
          </View>
          <Text style={styles.left}>
            {strings.timeLeft(formats.duration(progress.secondsLeft))}
          </Text>
        </View>
      )}
      <View style={styles.buttons}>
        <Button
          look="blurred"
          icon="play"
          label={mainLabel}
          focused={isFocused(BUTTONS, MAIN)}
        />
        <Button
          look="blurred"
          icon="heart"
          iconFilled={isFavourite}
          label={
            isFavourite ? strings.removeFromFavourites : strings.addToFavourites
          }
          focused={isFocused(BUTTONS, FAVOURITE)}
        />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 24
  },
  bar: { width: 360 },
  left: { color: theme.dim, fontSize: 24 },
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
    marginHorizontal: -RING
  }
})

export { BUTTON_ROW, DetailsButtons, FAVOURITE, MAIN }
