import { useFonts } from 'expo-font'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { JellyfinClient } from './jellyfin/client.ts'
import type { Session } from './jellyfin/types.ts'
import { LanguageProvider } from './language/language-context.ts'
import { tvLanguage } from './language/language.ts'
import { SignInScreen } from './screens/sign-in-screen.tsx'
import { SignedInScreens } from './screens/signed-in-screens.tsx'
import { loadStored, saveStored } from './session-store.ts'
import { languageIn } from './settings/settings.ts'
import { useSettings } from './settings/use-settings.ts'
import { endSession } from './sign-out.ts'
import { FontProvider } from './ui/font-context.ts'
import { FONT_FILES } from './ui/font-files.ts'
import { FONTS } from './ui/font.ts'
import { theme } from './ui/theme.ts'

function App() {
  const [fontLoaded, fontError] = useFonts(FONT_FILES)
  const [languageOfTv] = useState(tvLanguage)
  const { settings, changeSettings } = useSettings()
  const [{ deviceId, session }, setStored] = useState(loadStored)
  const client = useMemo(
    () =>
      session ? new JellyfinClient(session.server, deviceId, session) : null,
    [deviceId, session]
  )

  const fontSettled = fontLoaded || fontError !== null

  const setSession = (next: Session | null) => {
    const value = { deviceId, session: next }
    saveStored(value)
    setStored(value)
  }

  return (
    <View style={styles.root}>
      {fontSettled && (
        <LanguageProvider value={languageIn(settings, languageOfTv)}>
          <FontProvider value={FONTS[settings.font]}>
            {client === null || session === null ? (
              <SignInScreen deviceId={deviceId} onSignedIn={setSession} />
            ) : (
              <SignedInScreens
                client={client}
                account={session}
                settings={settings}
                onChangeSettings={changeSettings}
                onSignOut={() => {
                  endSession(client)
                  setSession(null)
                }}
                onSignedOut={() => setSession(null)}
              />
            )}
          </FontProvider>
        </LanguageProvider>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.background }
})

export { App }
