import { StyleSheet, View } from 'react-native'

import { Icon, type IconName } from './icon.tsx'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

interface Props {
  readonly icon?: IconName
  readonly text: string
}

function Chip({ icon, text }: Props) {
  return (
    <View style={styles.chip}>
      {icon && <Icon name={icon} size={36} color={theme.text} />}
      <Text style={styles.text}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    maxWidth: 1200,
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    backgroundColor: theme.glassOverVideo
  },
  text: { flexShrink: 1, color: theme.text, fontSize: 26, textAlign: 'center' }
})

export { Chip }
