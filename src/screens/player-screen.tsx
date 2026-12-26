import { StyleSheet, View, useTVEventHandler } from 'react-native'

import type { JellyfinClient } from '../jellyfin/client.ts'
import { secondsFromTicks } from '../jellyfin/time.ts'
import type { MediaItem } from '../jellyfin/types.ts'
import { CONTROLS_HEIGHT, Controls } from '../player/controls.tsx'
import { Picture } from '../player/picture.tsx'
import { type PlayerAction, playerActionFor } from '../player/player-keys.ts'
import { useAwakeWhile } from '../player/use-awake-while.ts'
import { useControls } from '../player/use-controls.ts'
import { usePlayback } from '../player/use-playback.ts'
import { useTracks } from '../player/use-tracks.ts'
import { Text } from '../ui/text.tsx'
import { theme } from '../ui/theme.ts'

const JUMP_BACK_SECONDS = -10
const JUMP_FORWARD_SECONDS = 30

interface Props {
  readonly client: JellyfinClient
  readonly item: MediaItem
  readonly onClose: () => void
}

export function PlayerScreen({ client, item, onClose }: Props) {
  const playback = usePlayback(client, item, onClose)
  const { player, plan, seconds, playing, message, play, pause, jump } =
    playback
  const tracks = useTracks(client, item.Id, playback)
  const controls = useControls(playing)
  useAwakeWhile(playing)

  const pauseAndShowControls = () => {
    pause()
    controls.show()
  }
  const togglePlay = () => (player.playing ? pauseAndShowControls() : play())

  const actions: Readonly<Record<PlayerAction, () => void>> = {
    togglePlay,
    play,
    pauseAndShowControls,
    showControls: controls.show,
    jumpBack: () => jump(JUMP_BACK_SECONDS),
    jumpForward: () => jump(JUMP_FORWARD_SECONDS)
  }

  useTVEventHandler(({ eventType }) => {
    controls.keepShown()
    const action = playerActionFor(eventType, controls.areShown)
    if (action) actions[action]()
  })

  return (
    <View style={styles.page}>
      <Picture player={player} sizeUntilLoaded={plan?.pictureSize ?? null} />
      {controls.areShown && (
        <Controls
          title={item.Name}
          seconds={seconds}
          duration={secondsFromTicks(item.RunTimeTicks)}
          onTimeline={togglePlay}
          onAudioTracks={tracks.nextAudio}
          onSubtitles={tracks.nextSubtitle}
        />
      )}
      {tracks.subtitleText !== '' && (
        <View style={[styles.subtitles, controls.areShown && styles.raised]}>
          <Text style={styles.subtitle}>{tracks.subtitleText}</Text>
        </View>
      )}
      {message !== '' && <Text style={styles.message}>{message}</Text>}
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
  raised: { bottom: CONTROLS_HEIGHT + 20 },
  subtitle: {
    color: theme.text,
    fontSize: 46,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.55)'
  },
  message: {
    position: 'absolute',
    top: 130,
    left: 60,
    color: theme.text,
    fontSize: 28
  }
})
