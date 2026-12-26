import { createContext, useContext } from 'react'

import { FONTS, type Font } from './font.ts'

const FontContext = createContext<Font>(FONTS.inter)

const FontProvider = FontContext.Provider

function useFont(): Font {
  return useContext(FontContext)
}

export { FontProvider, useFont }
