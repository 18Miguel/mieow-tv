import { StyleSheet, View } from 'react-native'

import { usePressHandler } from '@/focus/use-press-handler.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import { secondsFromTicks } from '@/jellyfin/time.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { ControlsShade } from '@/player/controls-shade.tsx'
import { CONTROLS_HEIGHT, Controls } from '@/player/controls.tsx'
import { InfoPanel } from '@/player/info-panel.tsx'
import { JumpChip } from '@/player/jump-chip.tsx'
import { addJump } from '@/player/jumps.ts'
import { Picture } from '@/player/picture.tsx'
import { type PlayerAction, playerActionFor } from '@/player/player-keys.ts'
import { OFF, audioOptions, subtitleOptions } from '@/player/track-options.ts'
import { useAwakeWhile } from '@/player/use-awake-while.ts'
import { useControls } from '@/player/use-controls.ts'
import { useDescription } from '@/player/use-description.ts'
import { usePlayback } from '@/player/use-playback.ts'
import { useSubtitleText } from '@/player/use-subtitle-text.ts'
import { useTrickplay } from '@/player/use-trickplay.ts'
import { Chip } from '@/ui/chip.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'
import { useBriefly } from '@/ui/use-briefly.ts'
import { useLasting } from '@/ui/use-lasting.ts'

const JUMP_BACK_SECONDS = -10
const JUMP_FORWARD_SECONDS = 30
const PROBLEM_SHOWN_MS = 6000
const JUMP_SHOWN_MS = 1500
const LOADING_SHOWN_AFTER_MS = 700

interface Props {
  readonly client: JellyfinClient
  readonly item: MediaItem
  readonly onClose: () => void
}

export function PlayerScreen({ client, item, onClose }: Props) {
  const strings = useStrings()
  const [problem, showProblem] = useBriefly<string>(PROBLEM_SHOWN_MS)
  const [jumped, showJumped] = useBriefly<number>(JUMP_SHOWN_MS)
  const playback = usePlayback(client, item, onClose, showProblem)
  const { player, plan, seconds, playing, loading, play, pause, jump } =
    playback
  const subtitleText = useSubtitleText(
    client,
    item.Id,
    plan,
    seconds,
    showProblem
  )
  const trickplay = useTrickplay(client, item.Id, plan?.sourceId)
  const description = useDescription(client, item.Id)
  const duration = secondsFromTicks(item.RunTimeTicks)
  const isLoadingLong = useLasting(loading, LOADING_SHOWN_AFTER_MS)
  const controls = useControls(playing)
  useAwakeWhile(playing)

  const pauseAndShowControls = () => {
    pause()
    controls.show()
  }
  const togglePlay = () => (player.playing ? pauseAndShowControls() : play())

  const jumpBy = (by: number) => {
    jump(by)
    showJumped((total) => addJump(total, by))
  }
  const jumpBack = () => jumpBy(JUMP_BACK_SECONDS)
  const jumpForward = () => jumpBy(JUMP_FORWARD_SECONDS)

  const actions: Readonly<Record<PlayerAction, () => void>> = {
    togglePlay,
    play,
    pauseAndShowControls,
    showControls: controls.show,
    jumpBack,
    jumpForward
  }

  usePressHandler((key) => {
    controls.keepShown()
    const action = playerActionFor(key, controls.areShown)
    if (action) actions[action]()
  })

  const audio = {
    options: audioOptions(plan?.audio ?? [], strings),
    current: plan?.audioIndex === undefined ? null : String(plan.audioIndex),
    onChoose: (key: string) => playback.chooseAudio(Number(key))
  }
  const subtitles = {
    options: subtitleOptions(plan?.subtitles ?? [], strings),
    current: plan?.subtitle ? String(plan.subtitle.Index) : OFF,
    onChoose: (key: string) =>
      playback.chooseSubtitle(
        plan?.subtitles.find(({ Index }) => String(Index) === key) ?? null
      )
  }

  return (
    <View style={styles.page}>
      <Picture player={player} sizeUntilLoaded={plan?.pictureSize ?? null} />
      {controls.areShown && <ControlsShade />}
      {subtitleText !== '' && (
        <View style={[styles.subtitles, controls.areShown && styles.raised]}>
          <Text style={styles.subtitle}>{subtitleText}</Text>
        </View>
      )}
      {controls.areShown && (
        <Controls
          title={item.Name}
          seconds={seconds}
          duration={duration}
          audio={audio}
          subtitles={subtitles}
          trickplay={trickplay}
          infoPanel={
            <InfoPanel
              client={client}
              player={player}
              plan={plan}
              description={description}
              seconds={seconds}
              duration={duration}
            />
          }
          onTogglePlay={togglePlay}
          onSeek={playback.seekTo}
          onHide={controls.hide}
        />
      )}
      {jumped !== null && !controls.areShown && (
        <JumpChip total={jumped} seconds={seconds} />
      )}
      {isLoadingLong && (
        <View style={styles.centre}>
          <Chip text={strings.loading} />
        </View>
      )}
      {problem !== null && (
        <View style={styles.notice}>
          <Chip text={problem} />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  subtitles: {
    position: 'absolute',
    right: 160,
    bottom: 70,
    left: 160,
    alignItems: 'center'
  },
  raised: { bottom: CONTROLS_HEIGHT + 50 },
  subtitle: {
    color: theme.text,
    fontSize: 46,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.55)'
  },
  centre: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center'
  },
  notice: {
    position: 'absolute',
    top: 60,
    right: 0,
    left: 0,
    alignItems: 'center'
  }
})
