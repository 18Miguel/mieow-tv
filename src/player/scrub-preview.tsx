import { Animated, StyleSheet, View } from 'react-native'

import { formatTime } from '@/jellyfin/time.ts'
import type { Trickplay } from '@/jellyfin/trickplay.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { PREVIEW_WIDTH, type Scrub, previewLeft } from './scrub.ts'
import { TrickplayPicture } from './trickplay-picture.tsx'
import { useGlide } from './use-glide.ts'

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
      <View style={styles.time}>
        <Text style={styles.timeText}>{formatTime(scrub.target)}</Text>
      </View>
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
  },
  time: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 22,
    backgroundColor: theme.glassOverVideo
  },
  timeText: { color: theme.text, fontSize: 28, fontWeight: '700' }
})

export { ScrubPreview }
