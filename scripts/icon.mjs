import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  PAD,
  PAW_LEAN,
  PAW_MIDDLE,
  SYMBOL,
  TOES
} from '../src/shared/ui/brand-shapes.ts'
import { theme } from '../src/shared/ui/theme.ts'
import { pngOf } from './png.mjs'

const ICON = resolve(import.meta.dirname, '../assets/icon.png')
const SIZE = 512
const PAW_HEIGHT = 307
const BACKGROUND = '#0b0a0b'
const SAMPLES = 4
const CURVE_STEPS = 24

function drawIcon() {
  const outline = outlineOf(PAD)
  const background = rgb(BACKGROUND)
  const accent = rgb(theme.accent)
  return pngOf(SIZE, (x, y) =>
    mix(background, accent, coveredAt(x, y, outline))
  )
}

function coveredAt(x, y, outline) {
  const offsets = Array.from(
    { length: SAMPLES },
    (_, sample) => (sample + 0.5) / SAMPLES
  )
  const hits = offsets.flatMap((down) =>
    offsets.filter((right) => isInPaw(toPaw(x + right, y + down), outline))
  )
  return hits.length / SAMPLES ** 2
}

function toPaw(x, y) {
  const scale = PAW_HEIGHT / SYMBOL.height
  const point = {
    x: (x - SIZE / 2) / scale + SYMBOL.left + SYMBOL.width / 2,
    y: (y - SIZE / 2) / scale + SYMBOL.top + SYMBOL.height / 2
  }
  return turned(point, PAW_MIDDLE, -PAW_LEAN)
}

function isInPaw(point, outline) {
  return isInOutline(point, outline) || TOES.some((toe) => isInToe(point, toe))
}

function isInToe(point, toe) {
  const { x, y } = turned(point, toe, -toe.tilt)
  return ((x - toe.x) / toe.across) ** 2 + ((y - toe.y) / toe.along) ** 2 <= 1
}

function isInOutline({ x, y }, outline) {
  return outline.reduce((isInside, to, at) => {
    const from = outline.at(at - 1)
    const crosses =
      from.y > y !== to.y > y &&
      x < from.x + ((y - from.y) * (to.x - from.x)) / (to.y - from.y)
    return crosses ? !isInside : isInside
  }, false)
}

function outlineOf(path) {
  const numbers = path.match(/-?[\d.]+/g).map(Number)
  const points = Array.from({ length: numbers.length / 2 }, (_, at) => ({
    x: numbers[2 * at],
    y: numbers[2 * at + 1]
  }))
  const curves = Array.from({ length: (points.length - 1) / 3 }, (_, at) =>
    points.slice(3 * at, 3 * at + 4)
  )
  return curves.flatMap((curve) =>
    Array.from({ length: CURVE_STEPS }, (_, step) =>
      onCurve(curve, step / CURVE_STEPS)
    )
  )
}

function onCurve([start, leaving, arriving, end], along) {
  const left = 1 - along
  const at = (axis) =>
    left ** 3 * start[axis] +
    3 * left ** 2 * along * leaving[axis] +
    3 * left * along ** 2 * arriving[axis] +
    along ** 3 * end[axis]
  return { x: at('x'), y: at('y') }
}

function turned(point, middle, degrees) {
  const angle = (degrees * Math.PI) / 180
  const x = point.x - middle.x
  const y = point.y - middle.y
  return {
    x: middle.x + x * Math.cos(angle) - y * Math.sin(angle),
    y: middle.y + x * Math.sin(angle) + y * Math.cos(angle)
  }
}

function rgb(color) {
  return color.match(/[\da-f]{2}/gi).map((part) => Number.parseInt(part, 16))
}

function mix(under, over, part) {
  return under.map((value, at) => value + (over[at] - value) * part)
}

writeFileSync(ICON, drawIcon())
