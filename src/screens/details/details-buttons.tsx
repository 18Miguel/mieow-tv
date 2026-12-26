import { StyleSheet, View } from 'react-native'

import { progressOf } from '@/shared/jellyfin/progress.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useFormats, useStrings } from '@/shared/language/language-context.ts'
import { Button, IconButton } from '@/shared/ui/button.tsx'
import { RING } from '@/shared/ui/glass-pill.tsx'
import { ProgressBar } from '@/shared/ui/progress-bar.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import {
  BUTTONS_HEIGHT,
  ROOM_ABOVE_BUTTONS
} from '@/widgets/titles/row-scroll.ts'

import { BUTTONS, FAVOURITE, MAIN, MORE } from './details-rows.ts'
import { mainLabel } from './main-label.ts'
import type { More } from './use-more-menu.tsx'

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
        <IconButton
          look="blurred"
          icon="heart"
          iconFilled={isFavourite}
          iconColor={isFavourite ? theme.accent : undefined}
          hint={
            isFavourite ? strings.removeFromFavourites : strings.addToFavourites
          }
          besideEdge={video ? undefined : 'left'}
          focused={isFocused(BUTTONS, FAVOURITE)}
        />
        <View>
          {more.menu}
          {more.onlyLabel === null ? (
            <IconButton
              look="blurred"
              icon="more"
              hint={strings.moreOptions}
              focused={isFocused(BUTTONS, MORE)}
            />
          ) : (
            <Button
              look="blurred"
              icon="tick"
              label={more.onlyLabel}
              focused={isFocused(BUTTONS, MORE)}
            />
          )}
        </View>
      </View>
    </>
  )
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
    height: BUTTONS_HEIGHT,
    flexDirection: 'row',
    gap: 10,
    marginTop: ROOM_ABOVE_BUTTONS,
    marginHorizontal: -RING
  }
})

export { DetailsButtons }
