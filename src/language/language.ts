type Language = 'en-GB' | 'pt-PT'

function languageFor(tvLocale: string): Language {
  return tvLocale.split('-')[0] === 'pt' ? 'pt-PT' : 'en-GB'
}

function tvLanguage(): Language {
  return languageFor(new Intl.DateTimeFormat().resolvedOptions().locale)
}

export { languageFor, tvLanguage, type Language }
