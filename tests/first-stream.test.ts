import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  type FirstStreamOptions,
  planFirstStream
} from '@/screens/player/first-stream.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { qualityFor } from '@/shared/jellyfin/quality.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const client = new JellyfinClient('http://tv', 'dev1', {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
})

const film = (Width: number, Height: number) => ({
  Id: 'm',
  SupportsDirectPlay: true,
  DefaultAudioStreamIndex: 1,
  DefaultSubtitleStreamIndex: 3,
  MediaStreams: [
    { Index: 0, Type: 'Video', Width, Height },
    { Index: 1, Type: 'Audio', Language: 'eng' },
    { Index: 2, Type: 'Audio', Language: 'jpn' },
    { Index: 3, Type: 'Subtitle', Language: 'por', IsTextSubtitleStream: true }
  ]
})

async function firstStream(
  source: ReturnType<typeof film>,
  options: Omit<FirstStreamOptions, 'versionId'>
) {
  const requests: Record<string, unknown>[] = []
  globalThis.fetch = (async (_: string, init: RequestInit) => {
    requests.push(JSON.parse(init.body as string))
    return new Response(JSON.stringify({ MediaSources: [source] }))
  }) as typeof fetch
  const plan = await planFirstStream(client, 'film', {
    versionId: undefined,
    ...options
  })
  return { plan, requests }
}

test('a video above the default quality starts in it, with the tracks the server picked', async () => {
  const { plan, requests } = await firstStream(film(3840, 2160), {
    tracksToKeep: undefined,
    defaultQuality: qualityFor('1080p')
  })
  assert.equal(plan.quality, qualityFor('1080p'))
  assert.equal(plan.audioIndex, 1)
  assert.equal(plan.subtitle?.Index, 3)
  assert.equal(requests.at(-1)?.['MaxStreamingBitrate'], 20_000_000)
})

test('a video within the default quality plays as it is', async () => {
  for (const source of [film(1920, 800), film(1280, 720)]) {
    const { plan, requests } = await firstStream(source, {
      tracksToKeep: undefined,
      defaultQuality: qualityFor('1080p')
    })
    assert.equal(plan.quality, null)
    assert.equal(requests.length, 1)
  }
})

test('the next episode keeps its language and starts in the default quality', async () => {
  const { plan, requests } = await firstStream(film(1920, 1080), {
    tracksToKeep: {
      audio: { Index: 9, Type: 'Audio', Language: 'jpn' },
      subtitle: null
    },
    defaultQuality: qualityFor('720p')
  })
  assert.equal(plan.audioIndex, 2)
  assert.equal(plan.subtitle, null)
  assert.equal(plan.quality, qualityFor('720p'))
  assert.equal(requests.length, 2)
})

test('a video the server cannot convert to the default quality plays as it is', async () => {
  const asItIs = film(3840, 2160)
  globalThis.fetch = (async (_: string, init: RequestInit) => {
    const { MaxStreamingBitrate } = JSON.parse(init.body as string)
    const isLimited = MaxStreamingBitrate === 20_000_000
    const source = { ...asItIs, SupportsDirectPlay: !isLimited }
    return new Response(JSON.stringify({ MediaSources: [source] }))
  }) as typeof fetch
  const plan = await planFirstStream(client, 'film', {
    versionId: undefined,
    tracksToKeep: undefined,
    defaultQuality: qualityFor('1080p')
  })
  assert.equal(plan.method, 'DirectPlay')
  assert.equal(plan.quality, null)
})
