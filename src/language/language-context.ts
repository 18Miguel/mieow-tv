import { createContext, useContext, useMemo } from 'react'

import { type Formats, formatsFor } from './formats.ts'
import type { Language } from './language.ts'
import { STRINGS, type Strings } from './strings.ts'

const LanguageContext = createContext<Language>('en-GB')

export const LanguageProvider = LanguageContext.Provider

export function useStrings(): Strings {
  return STRINGS[useContext(LanguageContext)]
}

export function useFormats(): Formats {
  const language = useContext(LanguageContext)
  return useMemo(() => formatsFor(language), [language])
}
