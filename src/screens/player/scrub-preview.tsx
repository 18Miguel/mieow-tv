import { Animated, StyleSheet } from 'react-native'

import { formatTime } from '@/shared/jellyfin/time.ts'
import type { Trickplay } from '@/shared/jellyfin/trickplay.ts'
import { Bubble } from '@/shared/ui/bubble.tsx'
import { useGlide } from '@/shared/ui/use-glide.ts'

import { PREVIEW_WIDTH, type Scrub, previewLeft } from './scrub.ts'
import { TrickplayPicture } from './trickplay-picture.tsx'

interface Props {
  readonly scrub: Scrub
  readonly trickplay: Trickplay | null
  readonly marker: number
  readonly timelineWidth: number
}

function ScrubPreview({ scrub, trickplay, marker, timelineWidth }: Props) {
  const translateX = useGlide(previewLeft(marker, PREVIEW_WIDTH, timelineWidth))
  return (
    <Animated.View style={[styles.preview, { transform: [{ translateX }] }]}>
      {trickplay && <TrickplayPicture trickplay={trickplay} scrub={scrub} />}
      <Bubble text={formatTime(scrub.target)} />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  preview: {
    position: 'absolute',
    left: 0,
    bottom: '100%',
    width: PREVIEW_WIDTH,
    marginBottom: 12,
    alignItems: 'center',
    gap: 10
  }
})

export { ScrubPreview }
