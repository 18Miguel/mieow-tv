import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { type FocusGroup, startingAt } from '@/focus/moves.ts'
import { useFocus } from '@/focus/use-focus.ts'
import { useLayer } from '@/focus/use-layer.ts'
import { usePressHandler } from '@/focus/use-press-handler.ts'
import type { Trickplay } from '@/jellyfin/trickplay.ts'
import { useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { SUMMARY_HEIGHT, SUMMARY_LAYER } from './summary-card.tsx'
import { Timeline } from './timeline.tsx'
import { TrackMenu } from './track-menu.tsx'
import type { Option } from './track-options.ts'
import { CONTROLS_LAYER } from './use-controls.ts'
import { useScrub } from './use-scrub.ts'

const GAP = 16

const CONTROLS_HEIGHT = 240
const CONTROLS_WITH_SUMMARY_HEIGHT = CONTROLS_HEIGHT + GAP + SUMMARY_HEIGHT

const COLUMN = 'player-column'
const BUTTON_ROW = 'player-buttons'
const TIMELINE = 'timeline'
const AUDIO_TRACKS = 'audio-tracks'
const SUBTITLES = 'subtitles'
const INFO = 'info'

const BUTTONS = [AUDIO_TRACKS, SUBTITLES, INFO]

const GROUP: FocusGroup = {
  kind: 'column',
  name: COLUMN,
  children: [
    TIMELINE,
    {
      kind: 'row',
      name: BUTTON_ROW,
      children: BUTTONS
    }
  ]
}

interface Tracks {
  readonly options: readonly Option[]
  readonly current: string | null
  readonly onChoose: (key: string) => void
}

interface Props {
  readonly title: string
  readonly seconds: number
  readonly duration: number | null
  readonly audio: Tracks
  readonly subtitles: Tracks
  readonly trickplay: Trickplay | null
  readonly summaryCard: ReactNode
  readonly onTogglePlay: () => void
  readonly onSeek: (seconds: number) => void
  readonly onToggleStats: () => void
  readonly onHide: () => void
}

function Controls({
  title,
  seconds,
  duration,
  audio,
  subtitles,
  trickplay,
  summaryCard,
  onTogglePlay,
  onSeek,
  onToggleStats,
  onHide
}: Props) {
  const strings = useStrings()
  const audioMenu = useTrackMenu(AUDIO_TRACKS, audio)
  const subtitlesMenu = useTrackMenu(SUBTITLES, subtitles)
  const summary = useLayer(SUMMARY_LAYER)
  const presses: Readonly<Partial<Record<string, () => void>>> = {
    [TIMELINE]: onTogglePlay,
    [AUDIO_TRACKS]: audioMenu.open,
    [SUBTITLES]: subtitlesMenu.open,
    [INFO]: onToggleStats
  }
  const { isFocused, moveTo } = useFocus({
    group: GROUP,
    layer: CONTROLS_LAYER,
    onSelect: ({ item }) => presses[item]?.()
  })

  const isTimelineFocused = isFocused(COLUMN, TIMELINE)
  const isButtonFocused = BUTTONS.some((name) => isFocused(BUTTON_ROW, name))
  const { scrub, cancel } = useScrub({
    seconds,
    duration,
    canStart: isTimelineFocused,
    onConfirm: onSeek
  })

  const leaveScrubDownwards = () => {
    cancel()
    moveTo('down')
  }

  usePressHandler((key) => {
    if (key === 'up' && (isTimelineFocused || scrub)) onHide()
    if (key === 'down' && scrub) leaveScrubDownwards()
    if (key === 'down' && isButtonFocused) summary.open()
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
          focused={isTimelineFocused || scrub !== null}
          scrub={scrub}
          trickplay={trickplay}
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
        {summary.isOpen && summaryCard}
      </View>
    </>
  )
}

function useTrackMenu(name: string, { options, current, onChoose }: Tracks) {
  const layer = useLayer(name)
  const choose = (key: string) => {
    layer.close()
    onChoose(key)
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
    gap: GAP
  },
  buttons: { flexDirection: 'row', gap: 10, marginHorizontal: -7 },
  space: { flex: 1 }
})

export { CONTROLS_HEIGHT, CONTROLS_WITH_SUMMARY_HEIGHT, Controls, type Tracks }
