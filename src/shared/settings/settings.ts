import { qualityFor, qualityKey } from '@/shared/jellyfin/quality.ts'
import { type Language, isLanguage } from '@/shared/language/language.ts'
import { type FontName, isFontName } from '@/shared/ui/font.ts'

const TV_LANGUAGE = 'tv'
const SUBTITLE_SIZES = ['small', 'medium', 'large'] as const
const SUBTITLE_DRAWERS = ['app', 'tv'] as const

type SubtitleSize = (typeof SUBTITLE_SIZES)[number]
type SubtitleDrawer = (typeof SUBTITLE_DRAWERS)[number]

interface Settings {
  readonly language: Language | typeof TV_LANGUAGE
  readonly font: FontName
  readonly subtitleSize: SubtitleSize
  readonly subtitlesDrawnBy: SubtitleDrawer
  readonly defaultQuality: string
  readonly playsNext: boolean
}

type Checks = {
  readonly [Name in keyof Settings]: (value: unknown) => value is Settings[Name]
}

const DEFAULT_SETTINGS: Settings = {
  language: TV_LANGUAGE,
  font: 'inter',
  subtitleSize: 'medium',
  subtitlesDrawnBy: 'app',
  defaultQuality: qualityKey(null),
  playsNext: true
}

const CHECKS: Checks = {
  language: (value) => value === TV_LANGUAGE || isLanguage(value),
  font: isFontName,
  subtitleSize: (value): value is SubtitleSize =>
    SUBTITLE_SIZES.some((size) => size === value),
  subtitlesDrawnBy: (value): value is SubtitleDrawer =>
    SUBTITLE_DRAWERS.some((drawer) => drawer === value),
  defaultQuality: (value): value is string =>
    typeof value === 'string' && qualityKey(qualityFor(value)) === value,
  playsNext: (value) => typeof value === 'boolean'
}

function settingsFrom(stored: unknown): Settings {
  if (typeof stored !== 'object' || stored === null) return DEFAULT_SETTINGS
  const kept = Object.entries(stored).filter(
    ([name, value]) => name in CHECKS && CHECKS[name as keyof Settings](value)
  )
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(kept) }
}

function languageIn(
  { language }: Pick<Settings, 'language'>,
  tvLanguage: Language
): Language {
  return language === TV_LANGUAGE ? tvLanguage : language
}

export {
  DEFAULT_SETTINGS,
  SUBTITLE_DRAWERS,
  SUBTITLE_SIZES,
  TV_LANGUAGE,
  languageIn,
  settingsFrom,
  type Settings,
  type SubtitleSize
}
