import assert from 'node:assert/strict'
import { type TestContext, test } from 'node:test'

import { Seeking } from '@/screens/player/seeking.ts'

function fakePlayer(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const seeks: number[] = []
  const shown: number[] = []
  const player = {
    duration: 7200,
    get currentTime() {
      return seeks.at(-1) ?? 0
    },
    set currentTime(seconds: number) {
      seeks.push(seconds)
    }
  }
  const seeking = new Seeking(player, (seconds) => shown.push(seconds))
  const pass = (ms: number) => t.mock.timers.tick(ms)
  return { seeking, seeks, shown, pass }
}

test('a video resumes where the viewer stopped, once it has loaded', (t) => {
  const { seeking, seeks, shown } = fakePlayer(t)
  seeking.openAt(600)
  seeking.resumeOnceLoaded()
  assert.deepEqual(shown, [600])
  seeking.follow(0)
  assert.deepEqual(shown, [600])
  assert.deepEqual(seeks, [])
  seeking.loaded()
  assert.deepEqual(seeks, [600])
  seeking.follow(601)
  assert.deepEqual(shown, [600, 601])
})

test('a video from the beginning does not seek', (t) => {
  const { seeking, seeks } = fakePlayer(t)
  seeking.openAt(0)
  seeking.resumeOnceLoaded()
  seeking.loaded()
  assert.deepEqual(seeks, [])
})

test('quick jumps move the timeline at once and seek once', (t) => {
  const { seeking, seeks, shown, pass } = fakePlayer(t)
  seeking.openAt(100)
  seeking.jump(30)
  pass(200)
  seeking.jump(30)
  pass(200)
  seeking.jump(30)
  assert.deepEqual(shown, [100, 130, 160, 190])
  pass(249)
  assert.deepEqual(seeks, [])
  pass(1)
  assert.deepEqual(seeks, [190])
})

test('a jump soon after a seek waits longer', (t) => {
  const { seeking, seeks, pass } = fakePlayer(t)
  seeking.seekTo(100)
  pass(250)
  pass(1000)
  seeking.jump(30)
  pass(799)
  assert.deepEqual(seeks, [100])
  pass(1)
  assert.deepEqual(seeks, [100, 130])
})

test('the timeline does not fall back while a jump waits to seek', (t) => {
  const { seeking, shown, pass } = fakePlayer(t)
  seeking.openAt(100)
  seeking.jump(30)
  seeking.follow(100.25)
  assert.equal(shown.at(-1), 130)
  pass(250)
  seeking.follow(130.25)
  assert.equal(shown.at(-1), 130.25)
})

test('a jump while the video loads changes where it resumes', (t) => {
  const { seeking, seeks, pass } = fakePlayer(t)
  seeking.openAt(600)
  seeking.resumeOnceLoaded()
  seeking.jump(30)
  pass(5000)
  assert.deepEqual(seeks, [])
  seeking.loaded()
  assert.deepEqual(seeks, [630])
})

test('a new stream resumes where a waiting jump was going', (t) => {
  const { seeking, seeks, pass } = fakePlayer(t)
  seeking.openAt(100)
  seeking.jump(30)
  seeking.resumeOnceLoaded()
  pass(5000)
  assert.deepEqual(seeks, [])
  seeking.loaded()
  assert.deepEqual(seeks, [130])
})

test('an episode left for the next one counts as watched to its end', (t) => {
  const { seeking, seeks, pass } = fakePlayer(t)
  seeking.openAt(3000)
  seeking.jump(30)
  seeking.finishAt(3300)
  assert.equal(seeking.seconds, 3300)
  pass(5000)
  assert.deepEqual(seeks, [])
})

test('an end before the current moment does not move back', (t) => {
  const { seeking } = fakePlayer(t)
  seeking.openAt(3301)
  seeking.finishAt(3300)
  assert.equal(seeking.seconds, 3301)
})

test('without a known length, the player says where the video ends', (t) => {
  const { seeking } = fakePlayer(t)
  seeking.openAt(3000)
  seeking.finishAt(null)
  assert.equal(seeking.seconds, 7200)
})
