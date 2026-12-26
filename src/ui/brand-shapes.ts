interface Toe {
  readonly x: number
  readonly y: number
  readonly across: number
  readonly along: number
  readonly tilt: number
}

interface Letter {
  readonly x: number
  readonly path: string
}

const PAW_MIDDLE = { x: 50, y: 52 }

const PAD =
  'M50 50C62 50 77 66 77 78C77 87 69 90.5 61 88.5C54 86.7 46 86.7 39 88.5C31 90.5 23 87 23 78C23 66 38 50 50 50z'

const TOES: readonly Toe[] = [
  { x: 17, y: 48, across: 8.5, along: 12, tilt: -24 },
  { x: 37, y: 28, across: 9.5, along: 14, tilt: -8 },
  { x: 63, y: 28, across: 9.5, along: 14, tilt: 8 },
  { x: 83, y: 48, across: 8.5, along: 12, tilt: 24 }
]

const SYMBOL = {
  lean: `rotate(30 ${PAW_MIDDLE.x} ${PAW_MIDDLE.y})`,
  left: 11.95,
  top: 11.26,
  width: 79.55,
  height: 82.38
}

const NAME_STROKE = 14
const NAME: readonly Letter[] = [
  { x: 0, path: 'M0 70V-8L20 15Q31 24 42 15L62 -8V70' },
  { x: 88, path: 'M0 28V70' },
  { x: 114, path: 'M36 0H0V70H36M0 35H31' },
  { x: 210, path: 'M0 -1A36 36 0 0 1 0 71A36 36 0 0 1 0 -1z' },
  {
    x: 269,
    path: 'M0 0V46Q0 70 20 70Q40 70 40 46V26M40 46Q40 70 60 70Q80 70 80 46V0'
  }
]
const DOT = { x: 88, y: 1, radius: 8.5 }

const TV_STROKE = 8
const TV: readonly Letter[] = [
  { x: 380, path: 'M0 -3H44M22 -3V73' },
  { x: 438, path: 'M0 -3L23.5 73L47 -3' }
]

const LOGO = { left: -161, top: -34.5, width: 651, height: 132 }

export {
  DOT,
  LOGO,
  NAME,
  NAME_STROKE,
  PAD,
  PAW_MIDDLE,
  SYMBOL,
  TOES,
  TV,
  TV_STROKE,
  type Letter
}
