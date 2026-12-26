import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { findTrickplay, tileAt } from '@/shared/jellyfin/trickplay.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

function answer(body: unknown): string[] {
  const urls: string[] = []
  globalThis.fetch = (async (url: string) => {
    urls.push(url)
    return new Response(JSON.stringify(body), { status: 200 })
  }) as typeof fetch
  return urls
}

const client = new JellyfinClient('http://tv', 'dev1', {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
})

const pictures = {
  Width: 320,
  Height: 180,
  TileWidth: 10,
  TileHeight: 10,
  ThumbnailCount: 250,
  Interval: 10_000
}
const film = {
  Id: 'i',
  Trickplay: {
    m: { '320': pictures },
    other: { '320': { ...pictures, Height: 134, ThumbnailCount: 40 } }
  }
}

test('the pictures come from the media source that is playing', async () => {
  const urls = answer(film)
  const trickplay = await findTrickplay(client, 'i', 'm', 320)
  assert.deepEqual(urls, ['http://tv/Items/i?userId=u1'])
  assert.deepEqual(trickplay?.tile, { width: 320, height: 180 })
  assert.deepEqual(
    trickplay?.sheetUrls,
    [0, 1, 2].map(
      (sheet) =>
        `http://tv/Videos/i/Trickplay/320/${sheet}.jpg?MediaSourceId=m&ApiKey=tok`
    )
  )
  const other = await findTrickplay(client, 'i', 'other', 320)
  assert.deepEqual(other?.tile, { width: 320, height: 134 })
  assert.equal(other?.sheetUrls.length, 1)
})

test('the smallest pictures that fill the preview are used, or else the largest', async () => {
  const widthFor = async (...widths: number[]) => {
    const sizes = widths.map((Width) => [Width, { ...pictures, Width }])
    answer({ Id: 'i', Trickplay: { m: Object.fromEntries(sizes) } })
    return (await findTrickplay(client, 'i', 'm', 320))?.tile.width
  }
  assert.equal(await widthFor(160, 320, 640), 320)
  assert.equal(await widthFor(480, 640), 480)
  assert.equal(await widthFor(160, 240), 240)
})

test('a video without usable pictures has no trickplay', async () => {
  answer({ Id: 'i' })
  assert.equal(await findTrickplay(client, 'i', 'm', 320), null)
  answer({ Id: 'i', Trickplay: { other: { '320': pictures } } })
  assert.equal(await findTrickplay(client, 'i', 'm', 320), null)
  answer({
    Id: 'i',
    Trickplay: { m: { '320': { ...pictures, ThumbnailCount: 0 } } }
  })
  assert.equal(await findTrickplay(client, 'i', 'm', 320), null)
})

const film250 = {
  tile: { width: 320, height: 180 },
  columns: 10,
  rows: 10,
  tileCount: 250,
  secondsPerTile: 10,
  sheetUrls: ['sheet0', 'sheet1', 'sheet2']
}

test('the picture for a time is the right tile of the right sheet', () => {
  assert.deepEqual(tileAt(film250, 0), { sheet: 0, column: 0, row: 0 })
  assert.deepEqual(tileAt(film250, 9.9), { sheet: 0, column: 0, row: 0 })
  assert.deepEqual(tileAt(film250, 125), { sheet: 0, column: 2, row: 1 })
  assert.deepEqual(tileAt(film250, 1000), { sheet: 1, column: 0, row: 0 })
  assert.deepEqual(tileAt(film250, 2370), { sheet: 2, column: 7, row: 3 })
})

test('a time past the last picture shows the last picture', () => {
  assert.deepEqual(tileAt(film250, 2600), { sheet: 2, column: 9, row: 4 })
})
