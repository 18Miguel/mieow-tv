import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { findSegments } from '@/shared/jellyfin/segments.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

function answer(body: unknown, status = 200): string[] {
  const urls: string[] = []
  globalThis.fetch = (async (url: string) => {
    urls.push(url)
    return new Response(JSON.stringify(body), { status })
  }) as typeof fetch
  return urls
}

const client = new JellyfinClient('http://tv', 'dev1', {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
})

const marked = (Type: string, StartTicks: number, EndTicks: number) => ({
  Type,
  StartTicks,
  EndTicks
})

test("segments come from Jellyfin's own route, named and in seconds", async () => {
  const urls = answer({
    Items: [
      marked('Outro', 24_000_000_000, 25_000_000_000),
      marked('Recap', 0, 300_000_000),
      marked('Intro', 300_000_000, 905_000_000),
      marked('Commercial', 6_000_000_000, 6_300_000_000),
      marked('Preview', 25_000_000_000, 25_200_000_000)
    ]
  })
  assert.deepEqual(await findSegments(client, 'i1'), [
    { kind: 'recap', start: 0, end: 30 },
    { kind: 'intro', start: 30, end: 90.5 },
    { kind: 'adverts', start: 600, end: 630 },
    { kind: 'credits', start: 2400, end: 2500 },
    { kind: 'preview', start: 2500, end: 2520 }
  ])
  assert.deepEqual(urls, ['http://tv/MediaSegments/i1'])
})

test('overlapping segments of one type count as one, and separate ones stay apart', async () => {
  answer({
    Items: [
      marked('Commercial', 200_000_000, 400_000_000),
      marked('Commercial', 100_000_000, 500_000_000),
      marked('Intro', 300_000_000, 600_000_000),
      marked('Commercial', 450_000_000, 700_000_000),
      marked('Commercial', 900_000_000, 950_000_000)
    ]
  })
  assert.deepEqual(await findSegments(client, 'i1'), [
    { kind: 'adverts', start: 10, end: 70 },
    { kind: 'intro', start: 30, end: 60 },
    { kind: 'adverts', start: 90, end: 95 }
  ])
})

test('segments of an unknown type or without a length are left out', async () => {
  answer({
    Items: [
      marked('Unknown', 0, 100_000_000),
      marked('Intro', 200_000_000, 200_000_000)
    ]
  })
  assert.deepEqual(await findSegments(client, 'i1'), [])
})

test('a video that nobody marked has no segments', async () => {
  answer({ Items: [] })
  assert.deepEqual(await findSegments(client, 'i1'), [])
  answer({})
  assert.deepEqual(await findSegments(client, 'i1'), [])
})
