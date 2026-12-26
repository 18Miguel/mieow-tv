export type Language = 'en-GB' | 'pt-PT';

export function languageFor(tvLocale: string): Language {
  return tvLocale.split('-')[0] === 'pt' ? 'pt-PT' : 'en-GB';
}

export function tvLanguage(): Language {
  return languageFor(new Intl.DateTimeFormat().resolvedOptions().locale);
}
