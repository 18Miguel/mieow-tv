import type { RefObject } from 'react'
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  View
} from 'react-native'

import { useStrings } from '@/language/language-context.ts'
import { useFont } from '@/ui/font-context.ts'
import { glyphStyle } from '@/ui/font.ts'
import { glass } from '@/ui/glass.ts'
import { Icon } from '@/ui/icon.tsx'
import { theme } from '@/ui/theme.ts'

const PILL = { width: 886, height: 72 }
const TEXT_SIZE = 30
const RING_GAP = 4
const RING_WIDTH = 3
const FIELD_RING = RING_GAP + RING_WIDTH
const FIELD_HEIGHT = PILL.height + 2 * FIELD_RING
const FOCUSED_PLACEHOLDER = 'rgba(0, 0, 0, 0.55)'

interface Props {
  readonly input: RefObject<TextInputInstance | null>
  readonly text: string
  readonly focused: boolean
  readonly onChangeText: (text: string) => void
  readonly onTyped: (text: string) => void
}

function SearchField({ input, text, focused, onChangeText, onTyped }: Props) {
  const strings = useStrings()
  const font = useFont()
  const color = focused ? theme.onAccent : theme.text
  return (
    <View style={[styles.ring, focused && styles.focusedRing]}>
      <View style={[styles.field, focused && styles.focused]}>
        <Icon name="search" size={32} color={color} />
        <TextInput
          ref={input}
          style={[styles.text, glyphStyle(font, TEXT_SIZE), { color }]}
          value={text}
          onChangeText={onChangeText}
          placeholder={strings.searchFor}
          placeholderTextColor={focused ? FOCUSED_PLACEHOLDER : theme.dim}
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
  focusedRing: { borderColor: theme.accent },
  field: {
    ...PILL,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingHorizontal: 30,
    borderRadius: PILL.height / 2,
    ...glass
  },
  focused: { backgroundColor: theme.accent },
  text: {
    flex: 1,
    height: PILL.height,
    padding: 0
  }
})

export { FIELD_HEIGHT, PILL, SearchField }
