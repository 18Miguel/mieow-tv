import { QUALITIES } from '@/jellyfin/quality.ts'
import { LANGUAGES, LANGUAGE_NAMES } from '@/language/language.ts'
import type { Strings } from '@/language/strings.ts'
import { qualityKey } from '@/player/quality-options.ts'
import { resolutionName } from '@/player/resolution.ts'
import { FONTS, FONT_NAMES } from '@/ui/font.ts'
import type { Option } from '@/ui/option.ts'

import { SUBTITLE_SIZES, type Settings, TV_LANGUAGE } from './settings.ts'

const LANGUAGE = 'language'
const FONT = 'font'
const SUBTITLE_SIZE = 'subtitle-size'
const DEFAULT_QUALITY = 'default-quality'
const PLAYS_NEXT = 'plays-next'
const ON = 'on'
const OFF = 'off'

interface SettingRow {
  readonly name: string
  readonly label: string
  readonly options: readonly Option[]
  readonly current: string
  readonly choose: (key: string) => Settings
}

function settingRows(
  settings: Settings,
  strings: Strings
): readonly SettingRow[] {
  const row = <Name extends keyof Settings>(
    name: string,
    label: string,
    setting: Name,
    choices: readonly Choice<Settings[Name]>[]
  ): SettingRow => ({
    name,
    label,
    options: choices,
    current:
      choices.find(({ value }) => value === settings[setting])?.key ?? '',
    choose: (chosen) => {
      const choice = choices.find(({ key }) => key === chosen)
      return choice ? { ...settings, [setting]: choice.value } : settings
    }
  })

  return [
    row(LANGUAGE, strings.language, 'language', [
      named(TV_LANGUAGE, strings.tvLanguage),
      ...LANGUAGES.map((language) => named(language, LANGUAGE_NAMES[language]))
    ]),
    row(
      FONT,
      strings.font,
      'font',
      FONT_NAMES.map((name) => named(name, FONTS[name].family))
    ),
    row(
      SUBTITLE_SIZE,
      strings.subtitleSize,
      'subtitleSize',
      SUBTITLE_SIZES.map((size) => named(size, strings.subtitleSizes[size]))
    ),
    row(DEFAULT_QUALITY, strings.defaultQuality, 'defaultQuality', [
      named(qualityKey(null), strings.original),
      ...QUALITIES.map((quality) =>
        named(qualityKey(quality), resolutionName(quality))
      )
    ]),
    row(PLAYS_NEXT, strings.playNextAutomatically, 'playsNext', [
      { key: ON, label: strings.switchedOn, value: true },
      { key: OFF, label: strings.switchedOff, value: false }
    ])
  ]
}

interface Choice<Value> extends Option {
  readonly value: Value
}

function named<Value extends string>(
  value: Value,
  label: string
): Choice<Value> {
  return { key: value, label, value }
}

export { SUBTITLE_SIZE, settingRows, type SettingRow }
