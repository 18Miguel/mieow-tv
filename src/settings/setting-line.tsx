import { StyleSheet } from 'react-native'

import { GlassPill } from '@/ui/glass-pill.tsx'
import { Icon, type IconName } from '@/ui/icon.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

interface Props {
  readonly label: string
  readonly value?: string
  readonly icon?: IconName | undefined
  readonly focused: boolean
}

function SettingLine({ label, value, icon, focused }: Props) {
  const color = focused ? theme.onAccent : theme.text
  const quiet = focused ? 'rgba(0, 0, 0, 0.6)' : theme.dim
  return (
    <GlassPill look="alone" focused={focused}>
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
      {value !== undefined && (
        <Text style={[styles.value, { color: quiet }]} numberOfLines={1}>
          {value}
        </Text>
      )}
      {icon && (
        <Icon name={icon} size={30} color={icon === 'tick' ? color : quiet} />
      )}
    </GlassPill>
  )
}

const styles = StyleSheet.create({
  label: { flex: 1, fontSize: 26, fontWeight: '600' },
  value: { fontSize: 26 }
})

export { SettingLine }
