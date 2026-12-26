import assert from 'node:assert/strict'
import { test } from 'node:test'

import { glassBlur } from '@/shared/ui/glass.ts'
import { theme } from '@/shared/ui/theme.ts'
import {
  DARKNESS,
  FROM_BOTTOM,
  FROM_LEFT
} from '@/widgets/titles/backdrop-shade.ts'

type Rgb = readonly [red: number, green: number, blue: number]

const ENOUGH = 4.5
const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]
const TINTS = {
  systemThickMaterialDark: { color: '37, 37, 37', strength: 0.9 }
}
const TINT = TINTS[glassBlur.tint]
const BLUR_TINT = `rgba(${TINT.color}, ${(glassBlur.intensity / 100) * TINT.strength})`

function paint(color: string, under: Rgb): Rgb {
  if (color.startsWith('#')) {
    const [red, green, blue] = color.match(/[\da-f]{2}/gi)!
    return [
      Number.parseInt(red!, 16),
      Number.parseInt(green!, 16),
      Number.parseInt(blue!, 16)
    ]
  }
  const [red, green, blue, alpha] = color.match(/[\d.]+/g)!.map(Number)
  const over = (part: number, below: number) =>
    part * alpha! + below * (1 - alpha!)
  return [over(red!, under[0]), over(green!, under[1]), over(blue!, under[2])]
}

function luminance([red, green, blue]: Rgb): number {
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
}

function linear(channel: number): number {
  const part = channel / 255
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
}

function contrast(color: string, behind: Rgb): number {
  const lights = [luminance(paint(color, behind)), luminance(behind)]
  return (Math.max(...lights) + 0.05) / (Math.min(...lights) + 0.05)
}

function assertReadable(text: string, behind: Rgb) {
  const ratio = contrast(text, behind)
  assert.ok(ratio >= ENOUGH, `${text} has only ${ratio.toFixed(2)} to 1`)
}

function lightThrough(
  { darkUntil, clearFrom }: typeof FROM_LEFT,
  at: number
): number {
  const faded = (at - darkUntil) / (clearFrom - darkUntil)
  return 1 - DARKNESS * (1 - Math.min(1, Math.max(0, faded)))
}

function backdropAt(x: number, y: number, [red, green, blue]: Rgb): Rgb {
  const light =
    lightThrough(FROM_LEFT, x / 1920) * lightThrough(FROM_BOTTOM, 1 - y / 1080)
  return [red * light, green * light, blue * light]
}

for (const [scene, picture] of [
  ['bright', WHITE],
  ['dark', BLACK]
] as const) {
  test(`text on the player's glass is readable over a ${scene} scene`, () => {
    const shaded = paint(theme.glass, paint(theme.playerShade, picture))
    const alone = paint(theme.glassAlone, picture)
    for (const behind of [shaded, alone]) {
      assertReadable(theme.text, behind)
      assertReadable(theme.dim, behind)
    }
  })

  test(`buttons over a ${scene} picture are readable`, () => {
    assertReadable(theme.text, paint(BLUR_TINT, picture))
  })

  test(`the heart of a favourite is clear over a ${scene} backdrop`, () => {
    const button = paint(BLUR_TINT, backdropAt(600, 892, picture))
    assertReadable(theme.accent, button)
  })

  test(`the current screen in the nav bar is readable over a ${scene} backdrop`, () => {
    const glass = paint(BLUR_TINT, backdropAt(1360, 82, picture))
    assertReadable(theme.text, paint(theme.surface, glass))
  })

  test(`a title's texts are readable over a ${scene} backdrop`, () => {
    for (const y of [256, 450, 616])
      assertReadable(theme.text, backdropAt(1180, y, picture))
    assertReadable(theme.dim, backdropAt(1100, 480, picture))
  })

  test(`captions under the cards are readable over a ${scene} backdrop`, () => {
    assertReadable(theme.dim, backdropAt(1840, 890, picture))
  })
}

test('text on a focused button is readable', () => {
  const button = paint(theme.highlight, BLACK)
  assertReadable(theme.onHighlight, button)
  assertReadable(theme.dimOnHighlight, button)
})

test('the accent is clear on black', () => {
  assertReadable(theme.accent, BLACK)
})
