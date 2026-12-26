import { useFocus } from '@/shared/focus/use-focus.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'
import type { Settings } from '@/shared/settings/settings.ts'
import {
  type MainNavigation,
  useMainFocus
} from '@/widgets/main/use-main-focus.ts'

import type { SettingRow } from './setting-rows.ts'

const SETTINGS = 'settings-content'
const CHOICES = 'setting-choices'
const SIGN_OUT = 'sign-out'

interface Options {
  readonly navigation: MainNavigation
  readonly rows: readonly SettingRow[]
  readonly settings: Settings
  readonly onChange: (settings: Settings) => void
}

function useSettingsFocus({ navigation, rows, settings, onChange }: Options) {
  const choices = useLayer(CHOICES)
  const signOutQuestion = useLayer(SIGN_OUT)

  const { focused, isFocused } = useMainFocus({
    navigation,
    content: {
      kind: 'column',
      name: SETTINGS,
      children: [...rows.map(({ name }) => name), SIGN_OUT]
    },
    onSelect: ({ item }) => {
      const row = rows.find(({ name }) => name === item)
      if (!row) signOutQuestion.open()
      else if (row.switched) onChange(row.switched)
      else choices.open()
    }
  })
  const isOnSignOut = focused?.item === SIGN_OUT
  const row = rows.find(({ name }) => name === focused?.item) ?? rows[0]

  const choice = useFocus({
    group: {
      kind: 'column',
      name: CHOICES,
      startsAt: row?.current,
      children: row?.options.map(({ key }) => key) ?? []
    },
    layer: CHOICES,
    onSelect: ({ item }) => {
      if (row) onChange(row.choose(item))
      choices.close()
    }
  })

  return {
    row,
    isOnSignOut,
    isChoosing: choices.isOpen,
    isAsking: signOutQuestion.isOpen,
    shown:
      choices.isOpen && row && choice.focused
        ? row.choose(choice.focused.item)
        : settings,
    isFocused,
    isLineFocused: (name: string) => isFocused(SETTINGS, name),
    isChoiceFocused: (key: string) => choice.isFocused(CHOICES, key)
  }
}

export { SIGN_OUT, useSettingsFocus }
