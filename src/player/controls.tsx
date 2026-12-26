import { StyleSheet, View } from 'react-native'

import { type FocusGroup, startingAt } from '@/focus/moves.ts'
import { useFocus } from '@/focus/use-focus.ts'
import { useLayer } from '@/focus/use-layer.ts'
import { usePressHandler } from '@/focus/use-press-handler.ts'
import { useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { Timeline } from './timeline.tsx'
import { TrackMenu } from './track-menu.tsx'
import type { Option } from './track-options.ts'
import { CONTROLS_LAYER } from './use-controls.ts'

export const CONTROLS_HEIGHT = 240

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

export interface Tracks {
  readonly options: readonly Option[]
  readonly current: string | null
  readonly onChoose: (key: string) => void
}

type TimelineKey = 'select' | 'left' | 'right' | 'up'

interface Props {
  readonly title: string
  readonly seconds: number
  readonly duration: number | null
  readonly audio: Tracks
  readonly subtitles: Tracks
  readonly onTimeline: Readonly<Record<TimelineKey, () => void>>
}

export function Controls({
  title,
  seconds,
  duration,
  audio,
  subtitles,
  onTimeline
}: Props) {
  const strings = useStrings()
  const audioMenu = useTrackMenu(AUDIO_TRACKS, audio)
  const subtitlesMenu = useTrackMenu(SUBTITLES, subtitles)
  const presses: Readonly<Partial<Record<string, () => void>>> = {
    [TIMELINE]: onTimeline.select,
    [AUDIO_TRACKS]: audioMenu.open,
    [SUBTITLES]: subtitlesMenu.open
  }
  const { isFocused } = useFocus({
    group: GROUP,
    layer: CONTROLS_LAYER,
    onSelect: ({ item }) => presses[item]?.()
  })

  usePressHandler((key) => {
    if (!isFocused(COLUMN, TIMELINE)) return
    if (key === 'left') onTimeline.left()
    if (key === 'right') onTimeline.right()
    if (key === 'up') onTimeline.up()
  })

  return (
    <>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.bottom}>
        <Timeline
          seconds={seconds}
          duration={duration}
          focused={isFocused(COLUMN, TIMELINE)}
        />
        <View style={styles.buttons}>
          <View>
            {audioMenu.menu}
            <Button
              icon="audio"
              label={strings.audioTracks}
              focused={isFocused(BUTTON_ROW, AUDIO_TRACKS)}
            />
          </View>
          <View>
            {subtitlesMenu.menu}
            <Button
              icon="subtitles"
              label={strings.subtitles}
              focused={isFocused(BUTTON_ROW, SUBTITLES)}
            />
          </View>
          <View style={styles.space} />
          <Button icon="info" focused={isFocused(BUTTON_ROW, INFO)} />
        </View>
      </View>
    </>
  )
}

function useTrackMenu(name: string, { options, current, onChoose }: Tracks) {
  const layer = useLayer(name)
  const choose = (key: string) => {
    layer.close()
    if (key !== current) onChoose(key)
  }
  return {
    open: () => {
      if (options.length === 0) return
      layer.open(current === null ? undefined : startingAt(name, current))
    },
    menu: layer.isOpen && (
      <TrackMenu
        layer={name}
        options={options}
        current={current}
        onChoose={choose}
      />
    )
  }
}

const styles = StyleSheet.create({
  title: {
    position: 'absolute',
    top: 60,
    right: 80,
    left: 80,
    color: theme.text,
    fontSize: 40,
    fontWeight: '700'
  },
  bottom: {
    position: 'absolute',
    right: 80,
    bottom: 52,
    left: 80,
    gap: 16
  },
  buttons: { flexDirection: 'row', gap: 10, marginHorizontal: -7 },
  space: { flex: 1 }
})
