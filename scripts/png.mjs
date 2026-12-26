import { crc32, deflateSync } from 'node:zlib'

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const BITS = 8
const RGB = 2

function pngOf(size, colorAt) {
  const line = 1 + size * 3
  const pixels = Buffer.alloc(line * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      pixels.set(colorAt(x, y).map(Math.round), y * line + 1 + x * 3)

  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.set([BITS, RGB], 8)
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ])
}

function chunk(name, data) {
  const named = Buffer.concat([Buffer.from(name), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const check = Buffer.alloc(4)
  check.writeUInt32BE(crc32(named))
  return Buffer.concat([length, named, check])
}

export { pngOf }
