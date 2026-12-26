import type { VideoPlayer } from 'expo-video'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { PlaybackPlan } from '@/jellyfin/playback.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { type StatsFacts, statsLines } from './stats-lines.ts'
import { useBufferedTo } from './use-buffered-to.ts'
import { useTranscoding } from './use-transcoding.ts'

interface Props {
  readonly client: Pick<JellyfinClient, 'transcoding'>
  readonly player: Pick<VideoPlayer, 'bufferedPosition'>
  readonly plan: (StatsFacts['plan'] & Pick<PlaybackPlan, 'url'>) | null
  readonly seconds: number
  readonly duration: number | null
}

function Stats({ client, player, plan, seconds, duration }: Props) {
  const strings = useStrings()
  const formats = useFormats()
  const sent = useTranscoding(client, plan)
  const bufferedTo = useBufferedTo(player)
  const lines = statsLines(
    { plan, sent, seconds, duration, bufferedTo },
    strings,
    formats
  )

  return (
    <View style={styles.stats}>
      {lines.map(({ label, value }) => (
        <View key={label} style={styles.line}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  stats: {
    position: 'absolute',
    top: 130,
    left: 80,
    maxWidth: 1100,
    gap: 4,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: theme.radius,
    backgroundColor: theme.statsOverVideo
  },
  line: { flexDirection: 'row', gap: 16 },
  label: { width: 190, color: theme.dim, fontSize: 20 },
  value: { flexShrink: 1, color: theme.text, fontSize: 20 }
})

export { Stats }
