import { useFonts } from 'expo-font'
import { useCallback, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { RemoteProvider } from '@/focus/remote-context.ts'
import { JellyfinClient } from '@/jellyfin/client.ts'
import type { Session } from '@/jellyfin/types.ts'
import { LanguageProvider } from '@/language/language-context.ts'
import { tvLanguage } from '@/language/language.ts'
import { LaunchCover } from '@/launch/launch-cover.tsx'
import { useLaunchCover } from '@/launch/use-launch-cover.ts'
import { SignInScreen } from '@/screens/sign-in-screen.tsx'
import { SignedInScreens } from '@/screens/signed-in-screens.tsx'
import { languageIn } from '@/settings/settings.ts'
import { useSettings } from '@/settings/use-settings.ts'
import { FontProvider } from '@/ui/font-context.ts'
import { FONT_FILES } from '@/ui/font-files.ts'
import { FONTS } from '@/ui/font.ts'
import { theme } from '@/ui/theme.ts'

import { loadStored, saveStored } from './session-store.ts'
import { endSession } from './sign-out.ts'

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

  const [isHomeLoaded, setIsHomeLoaded] = useState(false)
  const areFontsSettled = fontLoaded || fontError !== null
  const isCoverUp = useLaunchCover({
    areFontsSettled,
    isSignedIn: session !== null,
    isHomeLoaded
  })

  const setSession = useCallback(
    (next: Session | null) => {
      const value = { deviceId, session: next }
      saveStored(value)
      setStored(value)
    },
    [deviceId]
  )
  const leaveSession = useCallback(() => setSession(null), [setSession])
  const noteHomeLoaded = useCallback(() => setIsHomeLoaded(true), [])

  return (
    <View style={styles.root}>
      <RemoteProvider value={!isCoverUp}>
        {areFontsSettled && (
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
                  onHomeLoaded={noteHomeLoaded}
                  onSignOut={() => {
                    endSession(client)
                    leaveSession()
                  }}
                  onSignedOut={leaveSession}
                />
              )}
            </FontProvider>
          </LanguageProvider>
        )}
      </RemoteProvider>
      <LaunchCover isUp={isCoverUp} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.background }
})

export { App }
