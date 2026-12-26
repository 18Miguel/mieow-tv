import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { RING } from '@/shared/ui/glass-pill.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

interface Props {
  readonly label: string
  readonly note?: string
  readonly children: ReactNode
}

function SettingList({ label, note, children }: Props) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.rows}>{children}</View>
      {note !== undefined && <Text style={styles.note}>{note}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 6,
    marginLeft: 30,
    color: theme.dim,
    fontSize: 25,
    fontWeight: '600'
  },
  rows: { marginHorizontal: -RING },
  note: { marginTop: 8, marginLeft: 30, color: theme.dim, fontSize: 24 }
})

export { SettingList }
