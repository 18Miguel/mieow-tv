import { StyleSheet, View } from 'react-native'

import { type FocusGroup, startingAt } from '@/shared/focus/moves.ts'
import { useFocus } from '@/shared/focus/use-focus.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'
import { usePressHandler } from '@/shared/focus/use-press-handler.ts'
import type { Trickplay } from '@/shared/jellyfin/trickplay.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { Button, IconButton } from '@/shared/ui/button.tsx'
import { DownHint } from '@/shared/ui/down-hint.tsx'
import { OptionMenu } from '@/shared/ui/option-menu.tsx'
import type { Option } from '@/shared/ui/option.ts'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { choiceText } from './choice-text.ts'
import {
  AUDIO_TRACKS,
  CONTROLS_BOTTOM,
  CONTROLS_COLUMN,
  CONTROLS_GAP,
  CONTROLS_LAYER,
  type MenuName,
  QUALITY,
  SUBTITLES,
  SUMMARY_LAYER,
  TIMELINE
} from './controls-layout.ts'
import { type Offer, OfferButton } from './offer-button.tsx'
import { Slide } from './slide.tsx'
import { Timeline } from './timeline.tsx'
import { useScrub } from './use-scrub.ts'

const BUTTON_ROW = 'player-buttons'
const OFFER = 'offer'
const INFO = 'info'

const BUTTONS = [AUDIO_TRACKS, SUBTITLES, QUALITY, INFO]

const WITHOUT_OFFER: FocusGroup = {
  kind: 'column',
  name: CONTROLS_COLUMN,
  children: [
    TIMELINE,
    {
      kind: 'row',
      name: BUTTON_ROW,
      children: BUTTONS
    }
  ]
}

const WITH_OFFER: FocusGroup = {
  ...WITHOUT_OFFER,
  children: [OFFER, ...WITHOUT_OFFER.children]
}

interface Choices {
  readonly options: readonly Option[]
  readonly current: string | null
  readonly onChoose: (key: string) => void
}

interface Props {
  readonly title: string
  readonly seconds: number
  readonly duration: number | null
  readonly choices: Readonly<Record<MenuName, Choices>>
  readonly trickplay: Trickplay | null
  readonly offer: Offer | null
  readonly statsShown: boolean
  readonly onChosen: (text: string) => void
  readonly onTogglePlay: () => void
  readonly onSeek: (seconds: number) => void
  readonly onToggleStats: () => void
  readonly onHide: () => void
}

function Controls({
  title,
  seconds,
  duration,
  choices,
  trickplay,
  offer,
  statsShown,
  onChosen,
  onTogglePlay,
  onSeek,
  onToggleStats,
  onHide
}: Props) {
  const strings = useStrings()
  const audioMenu = useOptionMenu(
    AUDIO_TRACKS,
    strings.audio,
    choices[AUDIO_TRACKS],
    onChosen
  )
  const subtitlesMenu = useOptionMenu(
    SUBTITLES,
    strings.subtitles,
    choices[SUBTITLES],
    onChosen
  )
  const qualityMenu = useOptionMenu(
    QUALITY,
    strings.quality,
    choices[QUALITY],
    onChosen
  )
  const menus = [
    { ...audioMenu, icon: 'audio', label: strings.audioTracks },
    { ...subtitlesMenu, icon: 'subtitles', label: strings.subtitles },
    { ...qualityMenu, icon: 'quality', label: strings.quality }
  ] as const
  const summary = useLayer(SUMMARY_LAYER)
  const presses: Readonly<Partial<Record<string, (() => void) | undefined>>> = {
    [OFFER]: offer?.press,
    [TIMELINE]: onTogglePlay,
    ...Object.fromEntries(menus.map(({ name, open }) => [name, open])),
    [INFO]: onToggleStats
  }
  const { isFocused, moveTo } = useFocus({
    group: offer ? WITH_OFFER : WITHOUT_OFFER,
    layer: CONTROLS_LAYER,
    onSelect: ({ item }) => presses[item]?.()
  })

  const isTimelineFocused = isFocused(CONTROLS_COLUMN, TIMELINE)
  const isOfferFocused = isFocused(CONTROLS_COLUMN, OFFER)
  const isTopFocused = offer ? isOfferFocused : isTimelineFocused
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
    if (key === 'up' && (isTopFocused || scrub)) onHide()
    if (key === 'down' && scrub) leaveScrubDownwards()
    if (key === 'down' && isButtonFocused) summary.open()
  })

  return (
    <Slide place={summary.isOpen ? 'above' : 'shown'}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {offer && !scrub && (
        <OfferButton label={offer.label} focused={isOfferFocused} />
      )}
      <View style={styles.bottom}>
        <Timeline
          seconds={seconds}
          duration={duration}
          focused={isTimelineFocused || scrub !== null}
          showsRemaining={!isFocused(BUTTON_ROW, INFO)}
          scrub={scrub}
          trickplay={trickplay}
        />
        <View style={styles.buttons}>
          {menus.map(({ name, icon, label, menu }) => (
            <View key={name}>
              {menu}
              <Button
                icon={icon}
                label={label}
                focused={isFocused(BUTTON_ROW, name)}
              />
            </View>
          ))}
          <View style={styles.space} />
          <IconButton
            icon="info"
            hint={statsShown ? strings.hideStats : strings.showStats}
            besideEdge="right"
            focused={isFocused(BUTTON_ROW, INFO)}
          />
        </View>
      </View>
      <DownHint height={CONTROLS_BOTTOM} opensNext={isButtonFocused} />
    </Slide>
  )
}

function useOptionMenu(
  name: MenuName,
  title: string,
  { options, current, onChoose }: Choices,
  onChosen: (text: string) => void
) {
  const layer = useLayer(name)
  const choose = (key: string) => {
    layer.close()
    onChosen(choiceText(title, options, key))
    onChoose(key)
  }
  return {
    name,
    open: () => {
      if (options.length === 0) return
      layer.open(current === null ? undefined : startingAt(name, current))
    },
    menu: layer.isOpen && (
      <OptionMenu
        layer={name}
        options={options}
        ticked={current === null ? [] : [current]}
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
    bottom: CONTROLS_BOTTOM,
    left: 80,
    gap: CONTROLS_GAP
  },
  buttons: { flexDirection: 'row', gap: 10, marginHorizontal: -7 },
  space: { flex: 1 }
})

export { Controls, type Choices }
