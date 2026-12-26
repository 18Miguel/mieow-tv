import { createContext, useContext, useMemo } from 'react'

import { type Formats, formatsFor } from './formats.ts'
import type { Language } from './language.ts'
import { STRINGS, type Strings } from './strings.ts'

const LanguageContext = createContext<Language>('en-GB')

const LanguageProvider = LanguageContext.Provider

function useStrings(): Strings {
  return STRINGS[useContext(LanguageContext)]
}

function useFormats(): Formats {
  const language = useContext(LanguageContext)
  return useMemo(() => formatsFor(language), [language])
}

export { LanguageProvider, useStrings, useFormats }
