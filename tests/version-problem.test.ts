import assert from 'node:assert/strict'
import { test } from 'node:test'

import { versionProblem } from '../scripts/version-problem.ts'

const versions = { 'app.json': '0.1.0', 'package.json': '0.1.0' }

test('a tag that matches the app is accepted', () => {
  assert.equal(versionProblem('v0.1.0', versions), null)
})

test('a tag ahead of the app says which files are behind', () => {
  assert.equal(
    versionProblem('v0.2.0', versions),
    'The tag says 0.2.0, but app.json says 0.1.0 and package.json says 0.1.0.'
  )
})

test('only the file left behind is named', () => {
  assert.equal(
    versionProblem('v0.2.0', { ...versions, 'app.json': '0.2.0' }),
    'The tag says 0.2.0, but package.json says 0.1.0.'
  )
})

test('a tag that is not v and three numbers is refused', () => {
  for (const tag of ['0.1.0', 'v0.1', 'v0.1.0-beta', 'version-0.1.0', '']) {
    assert.equal(
      versionProblem(tag, versions),
      `The tag "${tag}" is not v and three numbers, such as v0.1.0.`
    )
  }
})
