import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Session } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import type { Settings } from '@/shared/settings/settings.ts'
import { Portrait } from '@/shared/ui/portrait.tsx'
import { Question } from '@/shared/ui/question.tsx'
import { MainFrame } from '@/widgets/main/main-frame.tsx'
import { NAV_BAR_BOTTOM } from '@/widgets/main/nav-bar.tsx'
import type { MainNavigation } from '@/widgets/main/use-main-focus.ts'

import { AboutApp } from './about-app.tsx'
import { SettingLine } from './setting-line.tsx'
import { SettingList } from './setting-list.tsx'
import { SettingPanel } from './setting-panel.tsx'
import { SettingPreview } from './setting-preview.tsx'
import { settingGroups } from './setting-rows.ts'
import { useProfilePicture } from './use-profile-picture.ts'
import { SIGN_OUT, useSettingsFocus } from './use-settings-focus.ts'

const PORTRAIT_SIZE = 200

interface Props {
  readonly client: JellyfinClient
  readonly navigation: MainNavigation
  readonly account: Pick<Session, 'userName' | 'server'>
  readonly settings: Settings
  readonly onChange: (settings: Settings) => void
  readonly onSignOut: () => void
}

function SettingsScreen({
  client,
  navigation,
  account: { userName, server },
  settings,
  onChange,
  onSignOut
}: Props) {
  const strings = useStrings()
  const profilePicture = useProfilePicture(client)
  const groups = settingGroups(settings, strings)
  const {
    row,
    isOnSignOut,
    isChoosing,
    isAsking,
    shown,
    isFocused,
    isLineFocused,
    isChoiceFocused
  } = useSettingsFocus({
    navigation,
    rows: groups.flatMap(({ rows }) => rows),
    settings,
    onChange
  })

  return (
    <View style={styles.page}>
      <MainFrame navigation={navigation} isFocused={isFocused}>
        <View style={styles.content}>
          {isOnSignOut || !row ? (
            <SettingPanel title={userName} note={server}>
              <Portrait
                size={PORTRAIT_SIZE}
                name={userName}
                uri={profilePicture}
              />
            </SettingPanel>
          ) : (
            <SettingPanel
              title={row.label}
              note={strings.settingNotes[row.name]}
            >
              <SettingPreview name={row.name} settings={shown} />
            </SettingPanel>
          )}
          <View style={styles.lists}>
            {isChoosing && row ? (
              <SettingList label={row.label}>
                {row.options.map(({ key, label }) => (
                  <SettingLine
                    key={key}
                    label={label}
                    icon={key === row.current ? 'tick' : undefined}
                    focused={isChoiceFocused(key)}
                  />
                ))}
              </SettingList>
            ) : (
              <>
                {groups.map(({ label, rows }, index) => (
                  <SettingList
                    key={label}
                    label={label}
                    {...(index === groups.length - 1 && {
                      note: strings.trackLanguagesInJellyfin
                    })}
                  >
                    {rows.map(({ name, label: setting, value, switched }) => (
                      <SettingLine
                        key={name}
                        label={setting}
                        value={value}
                        icon={switched ? undefined : 'more'}
                        focused={isLineFocused(name)}
                      />
                    ))}
                  </SettingList>
                ))}
                <SettingList label={strings.account}>
                  <SettingLine
                    label={strings.signOut}
                    value={userName}
                    focused={isLineFocused(SIGN_OUT)}
                  />
                </SettingList>
              </>
            )}
          </View>
        </View>
        <AboutApp />
      </MainFrame>
      {isAsking && (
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
  content: {
    flexDirection: 'row',
    gap: 80,
    paddingTop: NAV_BAR_BOTTOM + 60,
    paddingHorizontal: 80
  },
  lists: { flex: 1, gap: 28 }
})

export { SettingsScreen }
