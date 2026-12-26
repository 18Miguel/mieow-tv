import inter from '../../assets/fonts/inter.ttf'
import readingBold from '../../assets/fonts/mieow-reading-bold.otf'
import readingRegular from '../../assets/fonts/mieow-reading-regular.otf'
import { FONTS } from './font.ts'

const FONT_FILES = [
  { fontFamily: FONTS.inter.family, fontDefinitions: [{ path: inter }] },
  {
    fontFamily: FONTS.opendyslexic.family,
    fontDefinitions: [
      { path: readingRegular, weight: 400 },
      { path: readingBold, weight: 700 }
    ]
  }
]

export { FONT_FILES }
