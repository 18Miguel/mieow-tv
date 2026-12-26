import assert from 'node:assert/strict'
import { test } from 'node:test'

import { PAW_STEPS, type PawStep, ROUND_MS } from '@/shared/ui/paw-steps.ts'

const MOMENTS = Array.from({ length: ROUND_MS / 10 + 1 }, (_, at) => at * 10)
const FIRST = PAW_STEPS[0]!
const LAST = PAW_STEPS.at(-1)!

function opacityAt({ at, opacity }: PawStep, ms: number): number {
  const moment = ms / ROUND_MS
  const next = Math.max(
    1,
    at.findIndex((time) => time >= moment)
  )
  const from = at[next - 1]!
  const along = (moment - from) / (at[next]! - from)
  return opacity[next - 1]! + along * (opacity[next]! - opacity[next - 1]!)
}

test('five paws step down one after another', () => {
  const landed = PAW_STEPS.map((step) =>
    MOMENTS.find((ms) => opacityAt(step, ms) > 0.999)
  )
  assert.deepEqual(landed, [140, 460, 780, 1100, 1420])
})

test('the first paw is never seen together with the last', () => {
  for (const ms of MOMENTS)
    assert.ok(opacityAt(FIRST, ms) === 0 || opacityAt(LAST, ms) === 0)
})

test('the first paw steps down again as soon as the last is gone', () => {
  assert.ok(opacityAt(LAST, ROUND_MS - 10) > 0)
  assert.equal(opacityAt(LAST, ROUND_MS), 0)
  assert.ok(opacityAt(FIRST, 10) > 0)
})

test('each round starts and ends with no paws, so the loop has no jump', () => {
  for (const { at, opacity } of PAW_STEPS) {
    assert.deepEqual([at[0], at.at(-1)], [0, 1])
    assert.deepEqual([opacity[0], opacity.at(-1)], [0, 0])
  }
})

test('the moments of a step only go forwards', () => {
  for (const { at } of PAW_STEPS)
    assert.ok(at.every((time, place) => place === 0 || time > at[place - 1]!))
})
