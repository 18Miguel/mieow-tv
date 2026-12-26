import assert from 'node:assert/strict'
import { type TestContext, test } from 'node:test'

import { ProgressReports } from '@/screens/player/progress-reports.ts'
import {
  JellyfinClient,
  ServerUnreachableError
} from '@/shared/jellyfin/client.ts'

const session = {
  server: 'http://tv',
  token: 'tok',
  userId: 'u1',
  userName: 'Someone'
}
const START = 'http://tv/Sessions/Playing'
const PROGRESS = 'http://tv/Sessions/Playing/Progress'
const STOP = 'http://tv/Sessions/Playing/Stopped'

const plan = {
  sourceId: 'version-1',
  playSessionId: 'session-1',
  method: 'DirectPlay',
  audioIndex: 2,
  subtitle: null
} as const

function startReports(
  t: TestContext,
  respond = async (): Promise<Response> => new Response()
) {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const sent: [string, Record<string, unknown>][] = []
  t.mock.method(globalThis, 'fetch', (url: string, init: RequestInit) => {
    sent.push([url, JSON.parse(init.body as string)])
    return respond()
  })
  const player = { playing: true }
  const now: { plan: typeof plan | null; seconds: number } = {
    plan,
    seconds: 90
  }
  const reports = new ProgressReports({
    client: new JellyfinClient('http://tv', 'dev1', session),
    itemId: 'film-1',
    player,
    now: () => now
  })
  return { reports, sent, player, now }
}

test('Jellyfin hears what started, with its tracks and its place', (t) => {
  const { reports, sent } = startReports(t)
  reports.send('start')
  assert.deepEqual(sent, [
    [
      START,
      {
        ItemId: 'film-1',
        MediaSourceId: 'version-1',
        PlaySessionId: 'session-1',
        PlayMethod: 'DirectPlay',
        AudioStreamIndex: 2,
        SubtitleStreamIndex: -1,
        PositionTicks: 900_000_000,
        IsPaused: false,
        CanSeek: true
      }
    ]
  ])
})

test('progress is sent every ten seconds until playback stops', (t) => {
  const { reports, sent, player, now } = startReports(t)
  const stop = reports.keepSending()
  now.seconds = 100
  t.mock.timers.tick(10_000)
  player.playing = false
  now.seconds = 105.5
  t.mock.timers.tick(10_000)
  stop()
  t.mock.timers.tick(60_000)
  reports.send('stop')
  assert.deepEqual(
    sent.map(([url, { PositionTicks, IsPaused }]) => [
      url,
      PositionTicks,
      IsPaused
    ]),
    [
      [PROGRESS, 1_000_000_000, false],
      [PROGRESS, 1_055_000_000, true],
      [STOP, 1_055_000_000, true]
    ]
  )
})

test('nothing is sent before a stream is known', (t) => {
  const { reports, sent, now } = startReports(t)
  now.plan = null
  reports.send('progress')
  assert.deepEqual(sent, [])
})

test('a report the server missed leaves playback alone', async (t) => {
  const warn = t.mock.method(console, 'warn', () => undefined)
  const { reports } = startReports(t, () =>
    Promise.reject(new Error('offline'))
  )
  reports.send('progress')
  await new Promise((resolve) => setImmediate(resolve))
  const [message, error] = warn.mock.calls[0]?.arguments ?? []
  assert.equal(message, '[player] progress not reported')
  assert.ok(error instanceof ServerUnreachableError)
})
