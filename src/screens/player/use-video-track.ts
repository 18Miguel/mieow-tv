import { useEvent } from 'expo'
import type { VideoPlayer, VideoTrack } from 'expo-video'

function useVideoTrack(player: VideoPlayer): VideoTrack | null {
  const { videoTrack } = useEvent(player, 'videoTrackChange', {
    videoTrack: player.videoTrack
  })
  return videoTrack
}

export { useVideoTrack }
