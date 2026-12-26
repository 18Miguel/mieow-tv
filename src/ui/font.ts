interface Font {
  readonly family: string
  readonly scale: number
  readonly lineScale: number | null
}

const FONTS = {
  inter: { family: 'Inter', scale: 1, lineScale: null },
  opendyslexic: { family: 'MiEOW Reading', scale: 0.85, lineScale: 1.21 }
} as const satisfies Readonly<Record<string, Font>>

type FontName = keyof typeof FONTS

const FONT_NAMES = Object.keys(FONTS) as readonly FontName[]

function isFontName(value: unknown): value is FontName {
  return FONT_NAMES.some((name) => name === value)
}

interface TextSize {
  readonly fontSize?: number | undefined
  readonly lineHeight?: number | undefined
}

function glyphStyle(
  { family, scale }: Pick<Font, 'family' | 'scale'>,
  fontSize: number
) {
  return { fontFamily: family, fontSize: Math.round(fontSize * scale) }
}

function textStyle(
  font: Font,
  { fontSize, lineHeight }: TextSize
): TextSize & { readonly fontFamily: string } {
  if (fontSize === undefined) return { fontFamily: font.family }
  const line =
    lineHeight ??
    (font.lineScale === null ? null : Math.round(fontSize * font.lineScale))
  return {
    ...glyphStyle(font, fontSize),
    ...(line !== null && { lineHeight: line })
  }
}

export {
  FONTS,
  FONT_NAMES,
  glyphStyle,
  isFontName,
  textStyle,
  type Font,
  type FontName
}
