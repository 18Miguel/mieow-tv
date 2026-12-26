import type { RefObject } from 'react'
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  View
} from 'react-native'

import { useFont } from '@/shared/ui/font-context.ts'
import { glyphStyle } from '@/shared/ui/font.ts'
import { glass } from '@/shared/ui/glass.ts'
import { Icon } from '@/shared/ui/icon.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { NAV_BAR_MIDDLE } from '@/widgets/main/nav-bar.tsx'

const PILL = { width: 886, height: 72 }
const TEXT_SIZE = 30
const RING_GAP = 4
const RING_WIDTH = 3
const FIELD_RING = RING_GAP + RING_WIDTH
const FIELD_HEIGHT = PILL.height + 2 * FIELD_RING

const FIELD_PLACE = {
  position: 'absolute',
  top: NAV_BAR_MIDDLE - FIELD_HEIGHT / 2,
  right: 0,
  left: 0,
  alignItems: 'center'
} as const

interface Props {
  readonly input: RefObject<TextInputInstance | null>
  readonly text: string
  readonly placeholder: string
  readonly focused: boolean
  readonly onChangeText: (text: string) => void
  readonly onTyped: (text: string) => void
}

function SearchField({
  input,
  text,
  placeholder,
  focused,
  onChangeText,
  onTyped
}: Props) {
  const font = useFont()
  const color = focused ? theme.onHighlight : theme.text
  return (
    <View style={[styles.ring, focused && styles.focusedRing]}>
      <View style={[styles.field, focused && styles.focused]}>
        <Icon name="search" size={32} color={color} />
        <TextInput
          ref={input}
          style={[styles.text, glyphStyle(font, TEXT_SIZE), { color }]}
          value={text}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={focused ? theme.dimOnHighlight : theme.dim}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onEndEditing={({ nativeEvent }) => onTyped(nativeEvent.text)}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  ring: {
    padding: RING_GAP,
    borderRadius: PILL.height / 2 + FIELD_RING,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.highlight },
  field: {
    ...PILL,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingHorizontal: 30,
    borderRadius: PILL.height / 2,
    ...glass
  },
  focused: { backgroundColor: theme.highlight },
  text: {
    flex: 1,
    height: PILL.height,
    padding: 0
  }
})

export { FIELD_HEIGHT, FIELD_PLACE, PILL, SearchField }
