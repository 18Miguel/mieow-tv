import assert from 'node:assert/strict'
import { type TestContext, test } from 'node:test'

import { loadOptional } from '@/shared/load-optional.ts'

const settled = () => new Promise((resolve) => setImmediate(resolve))

test('the answer is shown when it arrives', async () => {
  const shown: string[] = []
  loadOptional(
    async () => 'Totoro',
    (title) => shown.push(title),
    '[player] no summary'
  )
  await settled()
  assert.deepEqual(shown, ['Totoro'])
})

test('an answer that arrives after the viewer moved on is ignored', async () => {
  const shown: string[] = []
  const leave = loadOptional(
    async () => 'Totoro',
    (title) => shown.push(title),
    '[player] no summary'
  )
  leave()
  await settled()
  assert.deepEqual(shown, [])
})

test('a failed load shows nothing and leaves a warning', async (t: TestContext) => {
  const warn = t.mock.method(console, 'warn', () => undefined)
  const failure = new Error('no route')
  const shown: string[] = []
  loadOptional(
    () => Promise.reject<string>(failure),
    (title) => shown.push(title),
    '[player] no summary'
  )
  await settled()
  assert.deepEqual(shown, [])
  assert.deepEqual(warn.mock.calls[0]?.arguments, [
    '[player] no summary',
    failure
  ])
})
