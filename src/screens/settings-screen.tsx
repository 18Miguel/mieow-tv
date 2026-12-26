import { Fragment } from 'react'
import { StyleSheet, View } from 'react-native'

import { useLayer } from '@/focus/use-layer.ts'
import type { Session } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { MainFrame } from '@/main/main-frame.tsx'
import { NAV_BAR_BOTTOM } from '@/main/nav-bar.tsx'
import { type MainNavigation, useMainFocus } from '@/main/use-main-focus.ts'
import { Account } from '@/settings/account.tsx'
import { SettingChoices } from '@/settings/setting-choices.tsx'
import { SUBTITLE_SIZE, settingRows } from '@/settings/setting-rows.ts'
import type { Settings } from '@/settings/settings.ts'
import { Question } from '@/ui/question.tsx'
import { Subtitle } from '@/ui/subtitle.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const SETTINGS = 'settings-content'
const ACCOUNT = 'account'
const SIGN_OUT = 'sign-out'

interface Props {
  readonly navigation: MainNavigation
  readonly account: Pick<Session, 'userName' | 'server'>
  readonly settings: Settings
  readonly onChange: (settings: Settings) => void
  readonly onSignOut: () => void
}

function SettingsScreen({
  navigation,
  account,
  settings,
  onChange,
  onSignOut
}: Props) {
  const strings = useStrings()
  const signOutQuestion = useLayer(SIGN_OUT)
  const rows = settingRows(settings, strings)
  const { isFocused } = useMainFocus({
    navigation,
    content: {
      kind: 'column',
      name: SETTINGS,
      children: [
        ...rows.map(({ name, options, current }) => ({
          kind: 'row' as const,
          name,
          startsAt: current,
          children: options.map(({ key }) => key)
        })),
        { kind: 'row', name: ACCOUNT, children: [SIGN_OUT] }
      ]
    },
    onSelect: ({ group, item }) => {
      const row = rows.find(({ name }) => name === group)
      if (row) onChange(row.choose(item))
      else signOutQuestion.open()
    }
  })
  return (
    <View style={styles.page}>
      <MainFrame current={navigation.current} isFocused={isFocused}>
        <View style={styles.content}>
          {rows.map((row) => (
            <Fragment key={row.name}>
              <SettingChoices row={row} isFocused={isFocused} />
              {row.name === SUBTITLE_SIZE && (
                <View style={styles.preview}>
                  <Subtitle
                    text={strings.subtitleSample}
                    size={settings.subtitleSize}
                  />
                </View>
              )}
            </Fragment>
          ))}
          <Text style={styles.note}>{strings.trackLanguagesInJellyfin}</Text>
          <Account
            account={account}
            isSignOutFocused={isFocused(ACCOUNT, SIGN_OUT)}
          />
        </View>
      </MainFrame>
      {signOutQuestion.isOpen && (
        <Question
          layer={SIGN_OUT}
          text={strings.signOutQuestion}
          confirmLabel={strings.signOut}
          onConfirm={onSignOut}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { paddingTop: NAV_BAR_BOTTOM + 48, paddingHorizontal: 80, gap: 20 },
  preview: {
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius,
    backgroundColor: theme.surface
  },
  note: { color: theme.dim, fontSize: 24 }
})

export { SettingsScreen }
