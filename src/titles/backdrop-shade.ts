interface Fade {
  readonly darkUntil: number
  readonly clearFrom: number
}

const DARKNESS = 0.8
const FROM_LEFT: Fade = { darkUntil: 0.45, clearFrom: 1 }
const FROM_BOTTOM: Fade = { darkUntil: 0.1, clearFrom: 0.7 }

const BACKDROP_SHADE = [
  gradient('right', FROM_LEFT),
  gradient('top', FROM_BOTTOM)
].join(', ')

function gradient(
  towards: 'right' | 'top',
  { darkUntil, clearFrom }: Fade
): string {
  return `linear-gradient(to ${towards}, rgba(0, 0, 0, ${DARKNESS}) ${darkUntil * 100}%, transparent ${clearFrom * 100}%)`
}

export { BACKDROP_SHADE, DARKNESS, FROM_BOTTOM, FROM_LEFT }
