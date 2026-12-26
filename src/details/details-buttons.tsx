import { StyleSheet, View } from 'react-native'

import type { FocusGroup } from '@/focus/moves.ts'
import { progressOf } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'
import { RING } from '@/ui/glass-pill.tsx'
import { ProgressBar } from '@/ui/progress-bar.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { mainLabel } from './main-label.ts'
import type { More } from './use-more-menu.tsx'

const BUTTONS = 'details-buttons'
const MAIN = 'main'
const FAVOURITE = 'favourite'
const MORE = 'more'

interface Props {
  readonly video: MediaItem | null
  readonly isFavourite: boolean
  readonly isFocused: (group: string, item: string) => boolean
  readonly more: Pick<More, 'onlyLabel' | 'menu'>
}

function DetailsButtons({ video, isFavourite, isFocused, more }: Props) {
  const strings = useStrings()
  const formats = useFormats()
  const progress = video && progressOf(video)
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
        {video && (
          <Button
            look="blurred"
            icon="play"
            label={mainLabel(video, strings)}
            focused={isFocused(BUTTONS, MAIN)}
          />
        )}
        <Button
          look="blurred"
          icon="heart"
          iconFilled={isFavourite}
          focused={isFocused(BUTTONS, FAVOURITE)}
        />
        <View>
          {more.menu}
          <Button
            look="blurred"
            {...(more.onlyLabel === null
              ? { icon: 'more' }
              : { icon: 'tick', label: more.onlyLabel })}
            focused={isFocused(BUTTONS, MORE)}
          />
        </View>
      </View>
    </>
  )
}

function buttonRow(canPlay: boolean): FocusGroup {
  return {
    kind: 'row',
    name: BUTTONS,
    children: canPlay ? [MAIN, FAVOURITE, MORE] : [FAVOURITE, MORE]
  }
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 20
  },
  bar: { width: 360 },
  left: { color: theme.dim, fontSize: 24 },
  buttons: {
    height: 82,
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    marginHorizontal: -RING
  }
})

export { DetailsButtons, FAVOURITE, MAIN, MORE, buttonRow }
