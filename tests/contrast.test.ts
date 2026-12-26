import assert from 'node:assert/strict'
import { test } from 'node:test'

import { DARKNESS, FROM_BOTTOM, FROM_LEFT } from '@/titles/backdrop-shade.ts'
import { glassBlur } from '@/ui/glass.ts'
import { theme } from '@/ui/theme.ts'

const ENOUGH = 4.5
const WHITE = 255
const BLACK = 0
const TINTS = {
  systemThickMaterialDark: { color: '37, 37, 37', strength: 0.9 }
}
const TINT = TINTS[glassBlur.tint]
const BLUR_TINT = `rgba(${TINT.color}, ${(glassBlur.intensity / 100) * TINT.strength})`

function paint(color: string, under: number): number {
  if (color.startsWith('#')) return Number.parseInt(color.slice(1, 3), 16)
  const [gray, , , alpha] = color.match(/[\d.]+/g)!.map(Number)
  return gray! * alpha! + under * (1 - alpha!)
}

function luminance(gray: number): number {
  const part = gray / 255
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
}

function contrast(text: string, behind: number): number {
  const lights = [luminance(paint(text, behind)), luminance(behind)]
  return (Math.max(...lights) + 0.05) / (Math.min(...lights) + 0.05)
}

function assertReadable(text: string, behind: number) {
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

function backdropAt(x: number, y: number, picture: number): number {
  return (
    picture *
    lightThrough(FROM_LEFT, x / 1920) *
    lightThrough(FROM_BOTTOM, 1 - y / 1080)
  )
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
  const button = paint(theme.accent, BLACK)
  assertReadable(theme.onAccent, button)
  assertReadable(theme.dimOnAccent, button)
})
