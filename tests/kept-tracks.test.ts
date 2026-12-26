import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { planFirstStream } from '@/screens/player/first-stream.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { UsedTracks } from '@/shared/jellyfin/kept-tracks.ts'
import type { MediaStream } from '@/shared/jellyfin/types.ts'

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

const audio = (
  Index: number,
  Language?: string,
  DisplayTitle?: string
): MediaStream => ({
  Index,
  Type: 'Audio',
  ...(Language !== undefined && { Language }),
  ...(DisplayTitle !== undefined && { DisplayTitle })
})
const subtitle = (
  Index: number,
  Language?: string,
  DisplayTitle?: string
): MediaStream => ({
  ...audio(Index, Language, DisplayTitle),
  Type: 'Subtitle',
  IsTextSubtitleStream: true
})

const source = {
  Id: 'm',
  SupportsDirectPlay: true,
  DefaultAudioStreamIndex: 1,
  DefaultSubtitleStreamIndex: 3,
  MediaStreams: [
    audio(1, 'eng'),
    audio(2, 'jpn'),
    subtitle(3, 'eng', 'English - Forced'),
    subtitle(4, 'eng', 'English'),
    subtitle(5, 'por')
  ]
}

async function planAfter(used: UsedTracks) {
  const requests: Record<string, unknown>[] = []
  globalThis.fetch = (async (_: string, init: RequestInit) => {
    requests.push(JSON.parse(init.body as string))
    return new Response(JSON.stringify({ MediaSources: [source] }))
  }) as typeof fetch
  const plan = await planFirstStream(client, 'next', {
    versionId: undefined,
    tracksToKeep: used,
    defaultQuality: null
  })
  return {
    requests,
    audioIndex: plan.audioIndex,
    subtitleIndex: plan.subtitle?.Index ?? null
  }
}

test('the next episode plays in the languages just used', async () => {
  const { requests, ...tracks } = await planAfter({
    audio: audio(7, 'jpn'),
    subtitle: subtitle(9, 'por')
  })
  assert.deepEqual(tracks, { audioIndex: 2, subtitleIndex: 5 })
  assert.equal(requests[1]?.['MediaSourceId'], 'm')
  assert.equal(requests[1]?.['AudioStreamIndex'], 2)
})

test('subtitles that were off stay off', async () => {
  const { audioIndex, subtitleIndex } = await planAfter({
    audio: audio(1, 'eng'),
    subtitle: null
  })
  assert.deepEqual([audioIndex, subtitleIndex], [1, null])
})

test('a language the next episode lacks leaves the choice to the server', async () => {
  const { requests, ...tracks } = await planAfter({
    audio: audio(1, 'fra'),
    subtitle: subtitle(2, 'fra')
  })
  assert.deepEqual(tracks, { audioIndex: 1, subtitleIndex: 3 })
  assert.equal(requests.length, 1)
})

test('among tracks of one language, the one with the same name is kept', async () => {
  const { subtitleIndex } = await planAfter({
    audio: audio(1, 'eng'),
    subtitle: subtitle(2, 'eng', 'English')
  })
  assert.equal(subtitleIndex, 4)
})

test('among tracks of one language without that name, the one the server picked is kept', async () => {
  const { requests, subtitleIndex } = await planAfter({
    audio: audio(1, 'eng'),
    subtitle: subtitle(2, 'eng', 'English - SDH')
  })
  assert.equal(subtitleIndex, 3)
  assert.equal(requests.length, 1)
})

test('a track without a language leaves the choice to the server', async () => {
  const { requests, ...tracks } = await planAfter({
    audio: audio(1),
    subtitle: subtitle(2)
  })
  assert.deepEqual(tracks, { audioIndex: 1, subtitleIndex: 3 })
  assert.equal(requests.length, 1)
})
