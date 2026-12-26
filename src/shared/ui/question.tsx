import { StyleSheet, View } from 'react-native'

import { useFocus } from '@/shared/focus/use-focus.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'
import { useStrings } from '@/shared/language/language-context.ts'

import { Button } from './button.tsx'
import { glassAlone } from './glass.ts'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const CONFIRM = 'confirm'
const CANCEL = 'cancel'

interface Props {
  readonly layer: string
  readonly text: string
  readonly confirmLabel: string
  readonly onConfirm: () => void
}

function Question({ layer, text, confirmLabel, onConfirm }: Props) {
  const strings = useStrings()
  const { close } = useLayer(layer)
  const { isFocused } = useFocus({
    group: { kind: 'row', name: layer, children: [CONFIRM, CANCEL] },
    layer,
    onSelect: ({ item }) => {
      if (item === CONFIRM) onConfirm()
      else close()
    }
  })
  return (
    <View style={styles.shade}>
      <View style={styles.card}>
        <Text style={styles.question}>{text}</Text>
        <View style={styles.buttons}>
          <Button label={confirmLabel} focused={isFocused(layer, CONFIRM)} />
          <Button label={strings.cancel} focused={isFocused(layer, CANCEL)} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  shade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)'
  },
  card: {
    alignItems: 'center',
    gap: 36,
    paddingHorizontal: 72,
    paddingVertical: 52,
    borderRadius: 40,
    ...glassAlone
  },
  question: { color: theme.text, fontSize: 36, fontWeight: '700' },
  buttons: { flexDirection: 'row', gap: 16 }
})

export { Question }
