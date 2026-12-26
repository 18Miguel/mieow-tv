import { useEvent } from 'expo'
import { type VideoPlayer, VideoView } from 'expo-video'
import { StyleSheet, View, useWindowDimensions } from 'react-native'

import type { Size } from '@/size.ts'

import { barsAround, fitPicture } from './fit-picture.ts'

interface Props {
  readonly player: VideoPlayer
  readonly sizeUntilLoaded: Size | null
}

function Picture({ player, sizeUntilLoaded }: Props) {
  const screen = useWindowDimensions()
  const { videoTrack } = useEvent(player, 'videoTrackChange', {
    videoTrack: player.videoTrack
  })
  const size = videoTrack?.size ?? sizeUntilLoaded ?? screen
  const box = fitPicture(size, screen)

  return (
    <View style={styles.page}>
      <VideoView
        player={player}
        contentFit="fill"
        nativeControls={false}
        style={[styles.video, box]}
      />
      {barsAround(box, screen).map((bar) => (
        <View key={`${bar.left},${bar.top}`} style={[styles.bar, bar]} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#000'
  },
  video: { position: 'absolute' },
  bar: { position: 'absolute', backgroundColor: '#000' }
})

export { Picture }
