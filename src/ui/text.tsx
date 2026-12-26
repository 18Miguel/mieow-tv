import { Text as NativeText, StyleSheet, type TextProps } from 'react-native'

import { useFont } from './font-context.ts'
import { textStyle } from './font.ts'

function Text({ style, ...props }: TextProps) {
  const inFont = textStyle(useFont(), StyleSheet.flatten(style) ?? {})
  return <NativeText {...props} style={[style, inFont]} />
}

export { Text }
