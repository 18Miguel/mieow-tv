import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { glassAlone } from '@/shared/ui/glass.ts'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

interface Props {
  readonly title: string
  readonly note: string
  readonly children: ReactNode
}

function SettingPanel({ title, note, children }: Props) {
  return (
    <View style={styles.panel}>
      <View style={styles.picture}>{children}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { width: 640 },
  picture: {
    height: 360,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 34,
    ...glassAlone
  },
  title: {
    marginTop: 32,
    color: theme.text,
    fontSize: 38,
    fontWeight: '700'
  },
  note: { marginTop: 12, color: theme.dim, fontSize: 27, lineHeight: 38 }
})

export { SettingPanel }
