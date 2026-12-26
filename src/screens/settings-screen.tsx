import { StyleSheet, View } from 'react-native'

import { useStrings } from '@/language/language-context.ts'
import { MainFrame } from '@/main/main-frame.tsx'
import { NAV_BAR_BOTTOM } from '@/main/nav-bar.tsx'
import { type MainNavigation, useMainFocus } from '@/main/use-main-focus.ts'
import { Button } from '@/ui/button.tsx'
import { RING } from '@/ui/glass-pill.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const SETTINGS = 'settings-content'
const SIGN_OUT = 'sign-out'

interface Props {
  readonly navigation: MainNavigation
  readonly onSignOut: () => void
}

function SettingsScreen({ navigation, onSignOut }: Props) {
  const strings = useStrings()
  const { isFocused } = useMainFocus({
    navigation,
    content: { kind: 'column', name: SETTINGS, children: [SIGN_OUT] },
    onSelect: ({ item }) => {
      if (item === SIGN_OUT) onSignOut()
    }
  })
  return (
    <MainFrame current={navigation.current} isFocused={isFocused}>
      <View style={styles.content}>
        <Text style={styles.name}>{strings.mainScreens.settings}</Text>
        <View style={styles.button}>
          <Button
            label={strings.signOut}
            focused={isFocused(SETTINGS, SIGN_OUT)}
          />
        </View>
      </View>
    </MainFrame>
  )
}

const styles = StyleSheet.create({
  content: { paddingTop: NAV_BAR_BOTTOM + 60, paddingHorizontal: 80, gap: 32 },
  name: { color: theme.text, fontSize: 60, fontWeight: '700' },
  button: { flexDirection: 'row', marginHorizontal: -RING }
})

export { SettingsScreen }
