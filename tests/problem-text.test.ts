import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { planPlayback } from '@/shared/jellyfin/playback.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { STRINGS } from '@/shared/language/strings.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const session = {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
}
const client = new JellyfinClient('http://tv', 'dev1', session)

const serverAnswers = (status: number, body: unknown) => {
  globalThis.fetch = async () => new Response(JSON.stringify(body), { status })
}

async function problemWith(work: () => Promise<unknown>): Promise<string> {
  const error = await work().then(
    () => assert.fail('nothing went wrong'),
    (reason: unknown) => reason
  )
  return problemText(error, STRINGS['pt-PT'])
}

test('a server that does not answer is explained in the language', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('Network request failed')
  }
  assert.equal(
    await problemWith(() => client.latestMovies()),
    'Não foi possível contactar o servidor.'
  )
})

test('a server error keeps its number', async () => {
  serverAnswers(503, {})
  assert.equal(
    await problemWith(() => client.latestMovies()),
    'O servidor respondeu com o erro 503.'
  )
})

test('a video the server cannot play keeps the server’s reason', async () => {
  serverAnswers(200, { ErrorCode: 'NoCompatibleStream', MediaSources: [] })
  assert.equal(
    await problemWith(() => planPlayback(client, 'i')),
    'O servidor não consegue reproduzir este vídeo (NoCompatibleStream).'
  )
})

test('a video the server cannot play without saying why is still explained', async () => {
  serverAnswers(200, { MediaSources: [] })
  assert.equal(
    await problemWith(() => planPlayback(client, 'i')),
    'O servidor não consegue reproduzir este vídeo.'
  )
})

test('a video the server cannot convert is explained', async () => {
  serverAnswers(200, { MediaSources: [{ Id: 'm' }] })
  assert.equal(
    await problemWith(() => planPlayback(client, 'i')),
    'O servidor não consegue converter este vídeo para a TV.'
  )
})

test('an unforeseen problem keeps its technical detail', () => {
  assert.equal(
    problemText(new Error('boom'), STRINGS['en-GB']),
    'Something unexpected went wrong (Error: boom).'
  )
})
