import { StyleSheet, View } from 'react-native'

import { CHOICE_RING, ChoicePill } from '@/ui/choice-pill.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import type { SettingRow } from './setting-rows.ts'

interface Props {
  readonly row: SettingRow
  readonly isFocused: (group: string, item: string) => boolean
}

function SettingChoices({
  row: { name, label, options, current },
  isFocused
}: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {options.map((option) => (
          <ChoicePill
            key={option.key}
            {...(option.key === current && { icon: 'tick' })}
            label={option.label}
            isCurrent={option.key === current}
            focused={isFocused(name, option.key)}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { width: 580, color: theme.text, fontSize: 28 },
  choices: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    marginHorizontal: -CHOICE_RING
  }
})

export { SettingChoices }
