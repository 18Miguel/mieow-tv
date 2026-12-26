import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

import { FONTS, glyphStyle, textStyle } from '@/shared/ui/font.ts'

test('text in Inter is drawn at the size and line height a screen asks for', () => {
  assert.deepEqual(textStyle(FONTS.inter, { fontSize: 26 }), {
    fontFamily: 'Inter',
    fontSize: 26
  })
  assert.deepEqual(textStyle(FONTS.inter, { fontSize: 26, lineHeight: 36 }), {
    fontFamily: 'Inter',
    fontSize: 26,
    lineHeight: 36
  })
})

test('MiEOW Reading is drawn smaller, so its capitals are as tall as Inter’s', () => {
  assert.deepEqual(glyphStyle(FONTS.opendyslexic, 100), {
    fontFamily: 'MiEOW Reading',
    fontSize: 85
  })
})

test('a line of MiEOW Reading takes the room a line of Inter would', () => {
  assert.equal(textStyle(FONTS.opendyslexic, { fontSize: 100 }).lineHeight, 121)
  assert.equal(
    textStyle(FONTS.opendyslexic, { fontSize: 26, lineHeight: 36 }).lineHeight,
    36
  )
})

test('sizes are whole pixels, because the TV cuts off the rest', () => {
  const { fontSize, lineHeight } = textStyle(FONTS.opendyslexic, {
    fontSize: 26
  })
  assert.deepEqual([fontSize, lineHeight], [22, 31])
})

test('text without a size of its own only changes font', () => {
  assert.deepEqual(textStyle(FONTS.opendyslexic, {}), {
    fontFamily: 'MiEOW Reading'
  })
})

test('no font file holds colours, which the TV would draw as noise', () => {
  const folder = new URL('../assets/fonts/', import.meta.url)
  const files = readdirSync(folder).filter((name) => /\.(otf|ttf)$/.test(name))
  assert.equal(files.length, 3)
  for (const name of files) {
    const font = readFileSync(new URL(name, folder))
    const tables = Array.from({ length: font.readUInt16BE(4) }, (_, index) =>
      font.toString('latin1', 12 + 16 * index, 16 + 16 * index)
    )
    assert.ok(tables.includes('head'), name)
    assert.ok(!tables.includes('COLR'), name)
  }
})
