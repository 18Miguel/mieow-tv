import assert from 'node:assert/strict'
import { type TestContext, afterEach, test } from 'node:test'

import {
  type PendingCode,
  askForCode,
  connectProblem,
  waitForApproval
} from '@/screens/sign-in/quick-connect.ts'
import {
  JellyfinClient,
  JellyfinError,
  ServerUnreachableError
} from '@/shared/jellyfin/client.ts'
import { STRINGS } from '@/shared/language/strings.ts'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const strings = STRINGS['en-GB']
const NOT_YET = Response.json({ Authenticated: false })
const APPROVED = Response.json({ Authenticated: true })
const SIGNED_IN = Response.json({
  AccessToken: 't',
  User: { Id: 'u', Name: 'Ana' }
})

function serve(...answers: (Response | Error)[]): string[] {
  const asked: string[] = []
  globalThis.fetch = (async (url: string) => {
    asked.push(url)
    const next = answers.shift()
    if (next === undefined) throw new Error(`Not expected: ${url}`)
    if (next instanceof Error) throw next
    return next.clone()
  }) as typeof fetch
  return asked
}

const settled = () => new Promise((resolve) => setImmediate(resolve))

function startWaiting(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const seen: string[] = []
  const pending: PendingCode = {
    client: new JellyfinClient('http://tv', 'dev1'),
    code: '123456',
    secret: 's'
  }
  const leave = waitForApproval(pending, {
    onSignedIn: ({ userName }) => seen.push(`signed in as ${userName}`),
    onExpired: () => seen.push('expired')
  })
  const pass = async (ms: number) => {
    t.mock.timers.tick(ms)
    await settled()
  }
  return { seen, leave, pass }
}

test('the server gives a code to show', async () => {
  const asked = serve(Response.json({ Code: '123456', Secret: 's' }))
  const { code, secret } = await askForCode('192.168.1.10:8096', 'dev1')
  assert.deepEqual({ code, secret }, { code: '123456', secret: 's' })
  assert.deepEqual(asked, ['http://192.168.1.10:8096/QuickConnect/Initiate'])
})

test('the viewer is signed in once the code is approved', async (t) => {
  const asked = serve(NOT_YET, APPROVED, SIGNED_IN)
  const { seen, pass } = startWaiting(t)
  await pass(2999)
  assert.equal(asked.length, 0)
  await pass(1)
  assert.deepEqual(seen, [])
  await pass(3000)
  assert.deepEqual(seen, ['signed in as Ana'])
  await pass(60_000)
  assert.equal(asked.length, 3)
})

test('an expired code ends the wait', async (t) => {
  const asked = serve(new Response(null, { status: 404 }))
  const { seen, pass } = startWaiting(t)
  await pass(3000)
  assert.deepEqual(seen, ['expired'])
  await pass(60_000)
  assert.equal(asked.length, 1)
})

test('the wait goes on when the server is out of reach for a moment', async (t) => {
  serve(new Error('offline'), APPROVED, SIGNED_IN)
  const { seen, pass } = startWaiting(t)
  await pass(3000)
  assert.deepEqual(seen, [])
  await pass(3000)
  assert.deepEqual(seen, ['signed in as Ana'])
})

test('nothing is asked after leaving the screen', async (t) => {
  const asked = serve()
  const { leave, pass } = startWaiting(t)
  leave()
  await pass(60_000)
  assert.equal(asked.length, 0)
})

test('an approval that arrives after leaving the screen is ignored', async (t) => {
  const asked = serve(APPROVED, SIGNED_IN)
  const { seen, leave, pass } = startWaiting(t)
  t.mock.timers.tick(3000)
  leave()
  await pass(60_000)
  assert.deepEqual(seen, [])
  assert.equal(asked.length, 2)
})

test('a server without Quick Connect says so, and other problems say what they are', () => {
  assert.equal(
    connectProblem(new JellyfinError(401, '/QuickConnect/Initiate'), strings),
    'Quick Connect is turned off on this server.'
  )
  assert.equal(
    connectProblem(new ServerUnreachableError('offline'), strings),
    'Could not reach the server.'
  )
})
