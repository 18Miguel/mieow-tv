import { StyleSheet, View } from 'react-native'

import { ButtonHint } from './button-hint.tsx'
import { type GlassLook, GlassPill } from './glass-pill.tsx'
import type { ScreenEdge } from './hint-shift.ts'
import { Icon, type IconName } from './icon.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const ICON_SIZE = 30

interface Look {
  readonly focused: boolean
  readonly look?: GlassLook
}

interface LabelledProps extends Look {
  readonly icon?: IconName
  readonly label: string
}

interface IconProps extends Look {
  readonly icon: IconName
  readonly iconFilled?: boolean
  readonly iconColor?: string | undefined
  readonly hint: string
  readonly besideEdge?: ScreenEdge | undefined
}

function Button({ icon, label, focused, look = 'shaded' }: LabelledProps) {
  return (
    <GlassPill look={look} focused={focused}>
      {icon && <Icon name={icon} size={ICON_SIZE} color={colorOf(focused)} />}
      <Text
        style={[styles.label, { color: colorOf(focused) }]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </GlassPill>
  )
}

function IconButton({
  icon,
  iconFilled = false,
  iconColor,
  hint,
  besideEdge,
  focused,
  look = 'shaded'
}: IconProps) {
  return (
    <View>
      <GlassPill look={look} focused={focused} round>
        <Icon
          name={icon}
          size={ICON_SIZE}
          color={colorOf(focused, iconColor)}
          filled={iconFilled}
        />
      </GlassPill>
      {focused && <ButtonHint text={hint} besideEdge={besideEdge} />}
    </View>
  )
}

function colorOf(focused: boolean, unfocused: string = theme.text): string {
  return focused ? theme.onHighlight : unfocused
}

const styles = StyleSheet.create({
  label: { fontSize: 26, fontWeight: '600' }
})

export { Button, IconButton }
