import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { saveFavourite } from '@/screens/details/favourite.ts'
import { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { canResume, progressOf } from '@/shared/jellyfin/progress.ts'
import { formatsFor } from '@/shared/language/formats.ts'
import { factsAbout } from '@/widgets/titles/facts.ts'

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

function answerWith(status: number): string[] {
  const calls: string[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push(`${init.method} ${url}`)
    return new Response('{}', { status })
  }) as typeof fetch
  return calls
}

test('a title without a logo has no logo address', () => {
  assert.equal(
    client.logoUrl({ Id: 'i', ImageTags: { Logo: 'l' } }, 160),
    'http://tv/Items/i/Images/Logo?fillHeight=160&quality=90&tag=l'
  )
  assert.equal(client.logoUrl({ Id: 'i', ImageTags: {} }, 160), null)
  assert.equal(client.logoUrl({ Id: 'i' }, 160), null)
})

test('a favourite shows at once and is saved in Jellyfin', async () => {
  const calls = answerWith(200)
  const shown: boolean[] = []
  const show = (isFavourite: boolean) => shown.push(isFavourite)
  const adding = saveFavourite(client, 'i', true, show)
  assert.deepEqual(shown, [true])
  await adding
  await saveFavourite(client, 'i', false, show)
  assert.deepEqual(shown, [true, false])
  assert.deepEqual(calls, [
    'POST http://tv/UserFavoriteItems/i?userId=u1',
    'DELETE http://tv/UserFavoriteItems/i?userId=u1'
  ])
})

test('a favourite the server refuses goes back to what it was', async () => {
  answerWith(403)
  const shown: boolean[] = []
  await assert.rejects(
    saveFavourite(client, 'i', true, (isFavourite) => shown.push(isFavourite)),
    /403/
  )
  assert.deepEqual(shown, [true, false])
})

test('progress is read only after the end of playback is saved', async () => {
  const calls: string[] = []
  let saveStop = () => {}
  globalThis.fetch = ((url: string) => {
    calls.push(new URL(url).pathname)
    const answer = new Response('{}', { status: 200 })
    return url.endsWith('/Stopped')
      ? new Promise((resolve) => (saveStop = () => resolve(answer)))
      : Promise.resolve(answer)
  }) as typeof fetch
  const stopping = client.report('stop', {})
  const reads = [client.item('i'), client.latestMovies()]
  await new Promise((resolve) => setTimeout(resolve, 5))
  assert.deepEqual(calls, ['/Sessions/Playing/Stopped'])
  saveStop()
  await stopping
  await Promise.all(reads)
  assert.deepEqual(calls, ['/Sessions/Playing/Stopped', '/Items/i', '/Items'])
})

test('progress can still be read when the end of playback was not saved', async () => {
  answerWith(500)
  await assert.rejects(client.report('stop', {}))
  answerWith(200)
  assert.deepEqual(await client.item('i'), {})
})

test('the facts about a film follow the language', () => {
  const film = {
    ProductionYear: 2021,
    CommunityRating: 7.849,
    RunTimeTicks: 67_200_000_000,
    OfficialRating: 'PG-13'
  }
  const facts = (language: 'en-GB' | 'pt-PT') =>
    factsAbout(film, formatsFor(language)).map((fact) =>
      fact.replace(/\s/g, ' ')
    )
  assert.deepEqual(facts('en-GB'), ['2021', '★ 7.8', '1 hr 52 mins', 'PG-13'])
  assert.deepEqual(facts('pt-PT'), ['2021', '★ 7,8', '1 h 52 min', 'PG-13'])
})

test('facts the server does not know are left out', () => {
  assert.deepEqual(factsAbout({}, formatsFor('en-GB')), [])
  assert.deepEqual(
    factsAbout({ CommunityRating: 8, OfficialRating: '' }, formatsFor('en-GB')),
    ['★ 8.0']
  )
})

test('a film left halfway has progress and time left', () => {
  assert.deepEqual(
    progressOf({
      RunTimeTicks: 60_000_000_000,
      UserData: { PlaybackPositionTicks: 15_000_000_000 }
    }),
    { fraction: 0.25, secondsLeft: 4500 }
  )
})

test('a film not started, or of unknown length, has no progress', () => {
  assert.equal(progressOf({ RunTimeTicks: 60_000_000_000 }), null)
  assert.equal(
    progressOf({
      RunTimeTicks: 60_000_000_000,
      UserData: { PlaybackPositionTicks: 0 }
    }),
    null
  )
  assert.equal(
    progressOf({ UserData: { PlaybackPositionTicks: 15_000_000_000 } }),
    null
  )
})

test('a film can be resumed only from a saved position', () => {
  assert.equal(
    canResume({ UserData: { PlaybackPositionTicks: 15_000_000_000 } }),
    true
  )
  assert.equal(canResume({ UserData: { PlaybackPositionTicks: 0 } }), false)
  assert.equal(canResume({}), false)
})
