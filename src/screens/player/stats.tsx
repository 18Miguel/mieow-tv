import type { VideoPlayer } from 'expo-video'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import { useFormats, useStrings } from '@/shared/language/language-context.ts'
import { glassAlone } from '@/shared/ui/glass.ts'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import {
  type StatsFacts,
  type StatsSection,
  statsColumns
} from './stats-columns.ts'
import { useBufferedTo } from './use-buffered-to.ts'
import { useEnvironment } from './use-environment.ts'
import { useTranscoding } from './use-transcoding.ts'
import { useVideoTrack } from './use-video-track.ts'

interface Props {
  readonly client: Pick<JellyfinClient, 'transcoding' | 'serverVersion'>
  readonly player: VideoPlayer
  readonly plan: (StatsFacts['plan'] & Pick<PlaybackPlan, 'url'>) | null
  readonly seconds: number
  readonly duration: number | null
  readonly visible: boolean
}

function Stats({ client, player, plan, seconds, duration, visible }: Props) {
  const strings = useStrings()
  const formats = useFormats()
  const sent = useTranscoding(client, plan)
  const bufferedTo = useBufferedTo(player)
  const environment = useEnvironment(client)
  const track = useVideoTrack(player)
  const columns = statsColumns(
    {
      plan,
      sent,
      seconds,
      duration,
      bufferedTo,
      decoded: track && {
        size: track.size,
        codec: track.mimeType,
        frameRate: track.frameRate
      },
      environment
    },
    strings,
    formats
  )

  return (
    <View style={[styles.stats, !visible && styles.hidden]}>
      {columns.map((sections) => (
        <View key={sections[0]?.title} style={styles.column}>
          {sections.map((section) => (
            <Section key={section.title} {...section} />
          ))}
        </View>
      ))}
    </View>
  )
}

function Section({ title, rows }: StatsSection) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {rows.map(({ label, value }) => (
        <View key={label} style={styles.row}>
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
    maxWidth: 1760,
    flexDirection: 'row',
    gap: 32,
    paddingHorizontal: 28,
    paddingVertical: 22,
    borderRadius: 32,
    ...glassAlone
  },
  hidden: { opacity: 0 },
  column: { width: 400, gap: 18 },
  section: { gap: 4 },
  title: {
    marginBottom: 4,
    color: theme.text,
    fontSize: 26,
    fontWeight: '700'
  },
  row: { flexDirection: 'row', gap: 12 },
  label: { width: 176, color: theme.dim, fontSize: 24 },
  value: { flex: 1, color: theme.text, fontSize: 24 }
})

export { Stats }
