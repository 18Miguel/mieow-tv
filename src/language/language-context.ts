import { createContext, useContext } from 'react';
import type { Language } from './language.ts';
import { STRINGS, type Strings } from './strings.ts';

const LanguageContext = createContext<Language>('en-GB');

export const LanguageProvider = LanguageContext.Provider;

export function useStrings(): Strings {
  return STRINGS[useContext(LanguageContext)];
}
