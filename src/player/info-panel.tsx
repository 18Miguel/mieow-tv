import type { VideoPlayer } from 'expo-video'
import { useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View
} from 'react-native'

import { usePressHandler } from '@/focus/use-press-handler.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { PlaybackPlan } from '@/jellyfin/playback.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import {
  type InfoFacts,
  type InfoSection,
  infoColumns
} from './info-columns.ts'
import { scrolledTo } from './info-scroll.ts'
import { useBufferedTo } from './use-buffered-to.ts'
import { useTranscoding } from './use-transcoding.ts'

const MAX_HEIGHT = 740

interface Props {
  readonly client: Pick<JellyfinClient, 'transcoding'>
  readonly player: Pick<VideoPlayer, 'bufferedPosition'>
  readonly plan: (InfoFacts['plan'] & Pick<PlaybackPlan, 'url'>) | null
  readonly description: string | null
  readonly seconds: number
  readonly duration: number | null
}

export function InfoPanel({
  client,
  player,
  plan,
  description,
  seconds,
  duration
}: Props) {
  const strings = useStrings()
  const formats = useFormats()
  const sent = useTranscoding(client, plan)
  const bufferedTo = useBufferedTo(player)
  const scroll = useScrollByKeys()
  const columns = infoColumns(
    { plan, sent, seconds, duration, bufferedTo },
    strings,
    formats
  )

  return (
    <View style={styles.panel}>
      <ScrollView
        {...scroll}
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {description !== null && (
          <Text style={styles.description}>{description}</Text>
        )}
        <View style={styles.columns}>
          {columns.map((sections, index) => (
            <View key={index} style={styles.column}>
              {sections.map((section) => (
                <Section key={section.title} {...section} />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}

function Section({ title, rows }: InfoSection) {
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

function useScrollByKeys() {
  const ref = useRef<ScrollViewInstance>(null)
  const offset = useRef(0)
  const [content, setContent] = useState(0)
  const [shown, setShown] = useState(0)

  usePressHandler((key) => {
    const next = scrolledTo(offset.current, key, { content, shown })
    if (next === offset.current) return
    offset.current = next
    ref.current?.scrollTo({ y: next, animated: true })
  })

  return {
    ref,
    onContentSizeChange: (_width: number, height: number) => setContent(height),
    onLayout: ({ nativeEvent }: LayoutChangeEvent) =>
      setShown(nativeEvent.layout.height)
  }
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    right: 7,
    bottom: '100%',
    left: 7,
    marginBottom: 12,
    padding: 36,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    backgroundColor: theme.menuOverVideo
  },
  scroll: { maxHeight: MAX_HEIGHT },
  description: {
    marginBottom: 28,
    color: theme.text,
    fontSize: 26,
    lineHeight: 38
  },
  columns: { flexDirection: 'row', gap: 48 },
  column: { flex: 1, gap: 28 },
  section: { gap: 8 },
  title: { color: theme.text, fontSize: 26, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 16 },
  label: { flex: 2, color: theme.dim, fontSize: 24 },
  value: { flex: 3, color: theme.text, fontSize: 24 }
})
