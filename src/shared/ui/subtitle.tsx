import { StyleSheet } from 'react-native'

import { Text } from './text.tsx'
import { theme } from './theme.ts'

const FONT_SIZES = { small: 36, medium: 46, large: 58 } as const

interface Props {
  readonly text: string
  readonly size: keyof typeof FONT_SIZES
}

function Subtitle({ text, size }: Props) {
  return (
    <Text style={[styles.subtitle, { fontSize: FONT_SIZES[size] }]}>
      {text}
    </Text>
  )
}

const styles = StyleSheet.create({
  subtitle: {
    color: theme.text,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.55)'
  }
})

export { Subtitle }
