import { useFonts } from 'expo-font'
import { useCallback, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { SignInScreen } from '@/screens/sign-in/sign-in-screen.tsx'
import { RemoteProvider } from '@/shared/focus/remote-context.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Session } from '@/shared/jellyfin/types.ts'
import { LanguageProvider } from '@/shared/language/language-context.ts'
import { tvLanguage } from '@/shared/language/language.ts'
import { languageIn } from '@/shared/settings/settings.ts'
import { useSettings } from '@/shared/settings/use-settings.ts'
import { FontProvider } from '@/shared/ui/font-context.ts'
import { FONT_FILES } from '@/shared/ui/font-files.ts'
import { FONTS } from '@/shared/ui/font.ts'
import { theme } from '@/shared/ui/theme.ts'

import { LaunchCover } from './launch-cover.tsx'
import { loadStored, saveStored } from './session-store.ts'
import { endSession } from './sign-out.ts'
import { SignedInScreens } from './signed-in-screens.tsx'
import { useLaunchCover } from './use-launch-cover.ts'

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
