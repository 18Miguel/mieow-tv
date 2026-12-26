import { type Strings, english } from '@/shared/language/locales/en-gb.ts'
import { portuguese } from '@/shared/language/locales/pt-pt.ts'

import type { Language } from './language.ts'

const STRINGS: Readonly<Record<Language, Strings>> = {
  'en-GB': english,
  'pt-PT': portuguese
}

export { STRINGS, type Strings }
