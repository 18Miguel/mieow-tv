import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { versionProblem } from './version-problem.ts'

const problem = versionProblem(process.argv[2] ?? '', {
  'app.json': read('app.json').expo.version,
  'package.json': read('package.json').version
})
if (problem) {
  console.error(problem)
  process.exitCode = 1
}

function read(file) {
  return JSON.parse(readFileSync(resolve(import.meta.dirname, '..', file)))
}
