import { StyleSheet, View } from 'react-native'

import type { FocusGroup } from '../focus/moves.ts'
import { useFocus } from '../focus/use-focus.ts'
import { useStrings } from '../language/language-context.ts'
import { Button } from '../ui/button.tsx'
import { Text } from '../ui/text.tsx'
import { theme } from '../ui/theme.ts'
import { Timeline } from './timeline.tsx'
import { CONTROLS_LAYER } from './use-controls.ts'

export const CONTROLS_HEIGHT = 230

const COLUMN = 'player-column'
const BUTTON_ROW = 'player-buttons'
const TIMELINE = 'timeline'
const AUDIO_TRACKS = 'audio-tracks'
const SUBTITLES = 'subtitles'
const INFO = 'info'

const GROUP: FocusGroup = {
  kind: 'column',
  name: COLUMN,
  children: [
    TIMELINE,
    {
      kind: 'row',
      name: BUTTON_ROW,
      children: [AUDIO_TRACKS, SUBTITLES, INFO]
    }
  ]
}

interface Props {
  readonly title: string
  readonly seconds: number
  readonly duration: number | null
  readonly onTimeline: () => void
  readonly onAudioTracks: () => void
  readonly onSubtitles: () => void
}

export function Controls({
  title,
  seconds,
  duration,
  onTimeline,
  onAudioTracks,
  onSubtitles
}: Props) {
  const strings = useStrings()
  const presses: Readonly<Partial<Record<string, () => void>>> = {
    [TIMELINE]: onTimeline,
    [AUDIO_TRACKS]: onAudioTracks,
    [SUBTITLES]: onSubtitles
  }
  const { isFocused } = useFocus({
    group: GROUP,
    layer: CONTROLS_LAYER,
    onSelect: ({ item }) => presses[item]?.()
  })

  return (
    <>
      <View style={styles.top}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.bottom}>
        <Timeline
          seconds={seconds}
          duration={duration}
          focused={isFocused(COLUMN, TIMELINE)}
        />
        <View style={styles.buttons}>
          <Button
            label={strings.audioTracks}
            focused={isFocused(BUTTON_ROW, AUDIO_TRACKS)}
          />
          <Button
            label={strings.subtitles}
            focused={isFocused(BUTTON_ROW, SUBTITLES)}
          />
          <View style={styles.space} />
          <Button label={strings.info} focused={isFocused(BUTTON_ROW, INFO)} />
        </View>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    paddingTop: 60,
    paddingHorizontal: 60,
    paddingBottom: 100,
    experimental_backgroundImage:
      'linear-gradient(to bottom, rgba(0, 0, 0, 0.8) 40%, transparent)'
  },
  title: { color: theme.text, fontSize: 44, fontWeight: '700' },
  bottom: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    paddingTop: 100,
    paddingHorizontal: 60,
    paddingBottom: 60,
    gap: 24,
    experimental_backgroundImage:
      'linear-gradient(to top, rgba(0, 0, 0, 0.8) 65%, transparent)'
  },
  buttons: { flexDirection: 'row', gap: 20 },
  space: { flex: 1 }
})
