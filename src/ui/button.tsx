import { StyleSheet } from 'react-native'

import { type GlassLook, GlassPill } from './glass-pill.tsx'
import { Icon, type IconName } from './icon.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

interface Props {
  readonly icon?: IconName
  readonly iconFilled?: boolean
  readonly label?: string
  readonly focused: boolean
  readonly look?: GlassLook
}

function Button({
  icon,
  iconFilled = false,
  label,
  focused,
  look = 'shaded'
}: Props) {
  return (
    <GlassPill look={look} focused={focused} round={label === undefined}>
      {icon && (
        <Icon
          name={icon}
          size={30}
          color={focused ? theme.onAccent : theme.text}
          filled={iconFilled}
        />
      )}
      {label !== undefined && (
        <Text
          style={[styles.label, focused && styles.focusedLabel]}
          numberOfLines={1}
        >
          {label}
        </Text>
      )}
    </GlassPill>
  )
}

const styles = StyleSheet.create({
  label: { color: theme.text, fontSize: 26, fontWeight: '600' },
  focusedLabel: { color: theme.onAccent }
})

export { Button }
