const LANGUAGE_NAMES = {
  'en-GB': 'English (GB)',
  'pt-PT': 'Português (Portugal)'
} as const

type Language = keyof typeof LANGUAGE_NAMES

const LANGUAGES = Object.keys(LANGUAGE_NAMES) as readonly Language[]

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value)
}

function languageFor(tvLocale: string): Language {
  return tvLocale.split('-')[0] === 'pt' ? 'pt-PT' : 'en-GB'
}

function tvLanguage(): Language {
  return languageFor(new Intl.DateTimeFormat().resolvedOptions().locale)
}

export {
  LANGUAGES,
  LANGUAGE_NAMES,
  isLanguage,
  languageFor,
  tvLanguage,
  type Language
}
