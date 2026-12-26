import { QUALITIES, qualityKey } from '@/shared/jellyfin/quality.ts'
import { resolutionName } from '@/shared/jellyfin/resolution.ts'
import { LANGUAGES, LANGUAGE_NAMES } from '@/shared/language/language.ts'
import type { Strings } from '@/shared/language/strings.ts'
import {
  SUBTITLE_DRAWERS,
  SUBTITLE_SIZES,
  type Settings,
  TV_LANGUAGE
} from '@/shared/settings/settings.ts'
import { FONTS, FONT_NAMES } from '@/shared/ui/font.ts'
import type { Option } from '@/shared/ui/option.ts'

const ON = 'on'
const OFF = 'off'

type SettingName =
  | 'language'
  | 'font'
  | 'subtitle-size'
  | 'subtitles-drawn-by'
  | 'default-quality'
  | 'plays-next'

interface SettingRow {
  readonly name: SettingName
  readonly label: string
  readonly value: string
  readonly switched: Settings | null
  readonly options: readonly Option[]
  readonly current: string
  readonly choose: (key: string) => Settings
}

interface SettingGroup {
  readonly label: string
  readonly rows: readonly SettingRow[]
}

function settingGroups(
  settings: Settings,
  strings: Strings
): readonly SettingGroup[] {
  const row = <Name extends keyof Settings>(
    name: SettingName,
    label: string,
    setting: Name,
    choices: readonly Choice<Settings[Name]>[]
  ): SettingRow => {
    const current = choices.find(({ value }) => value === settings[setting])
    return {
      name,
      label,
      value: current?.label ?? '',
      switched: null,
      options: choices,
      current: current?.key ?? '',
      choose: (chosen) => {
        const choice = choices.find(({ key }) => key === chosen)
        return choice ? { ...settings, [setting]: choice.value } : settings
      }
    }
  }

  const language = row('language', strings.language, 'language', [
    named(TV_LANGUAGE, strings.tvLanguage),
    ...LANGUAGES.map((each) => named(each, LANGUAGE_NAMES[each]))
  ])
  const font = row(
    'font',
    strings.font,
    'font',
    FONT_NAMES.map((name) => named(name, FONTS[name].family))
  )
  const subtitleSize = row(
    'subtitle-size',
    strings.subtitleSize,
    'subtitleSize',
    SUBTITLE_SIZES.map((size) => named(size, strings.subtitleSizes[size]))
  )
  const subtitlesDrawnBy = row(
    'subtitles-drawn-by',
    strings.subtitlesDrawnBy,
    'subtitlesDrawnBy',
    SUBTITLE_DRAWERS.map((drawer) =>
      named(drawer, strings.subtitleDrawers[drawer])
    )
  )
  const defaultQuality = row(
    'default-quality',
    strings.defaultQuality,
    'defaultQuality',
    [
      named(qualityKey(null), strings.original),
      ...QUALITIES.map((quality) =>
        named(qualityKey(quality), resolutionName(quality))
      )
    ]
  )
  const playsNext = {
    ...row('plays-next', strings.playNextAutomatically, 'playsNext', [
      { key: ON, label: strings.switchedOn, value: true },
      { key: OFF, label: strings.switchedOff, value: false }
    ]),
    switched: { ...settings, playsNext: !settings.playsNext }
  }

  return [
    { label: strings.generalSettings, rows: [language, font] },
    {
      label: strings.playbackSettings,
      rows: [subtitleSize, subtitlesDrawnBy, defaultQuality, playsNext]
    }
  ]
}

function settingRows(
  settings: Settings,
  strings: Strings
): readonly SettingRow[] {
  return settingGroups(settings, strings).flatMap(({ rows }) => rows)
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

export {
  settingGroups,
  settingRows,
  type SettingGroup,
  type SettingName,
  type SettingRow
}
