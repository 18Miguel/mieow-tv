import { StyleSheet, View } from 'react-native'

import { useStrings } from '@/language/language-context.ts'
import { MainFrame } from '@/main/main-frame.tsx'
import { type MainNavigation, useMainFocus } from '@/main/use-main-focus.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

interface Props {
  readonly navigation: MainNavigation
}

function UnbuiltScreen({ navigation }: Props) {
  const { mainScreens } = useStrings()
  const { current } = navigation
  const { isFocused } = useMainFocus({
    navigation,
    content: { kind: 'column', name: `${current}-content`, children: [] }
  })
  return (
    <MainFrame current={current} isFocused={isFocused}>
      <View style={styles.content}>
        <Text style={styles.name}>{mainScreens[current]}</Text>
      </View>
    </MainFrame>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  name: { color: theme.text, fontSize: 60, fontWeight: '700' }
})

export { UnbuiltScreen }
