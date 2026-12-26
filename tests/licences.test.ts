import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  licencesText,
  namesWithoutLicence,
  packageFolders,
  packageName
} from '../scripts/licences.ts'

test('every part of the app appears with its own licence', () => {
  assert.equal(
    licencesText([
      { name: 'react', licence: 'MIT License\n\nCopyright Meta\n' },
      { name: 'Inter', licence: 'SIL Open Font License' }
    ]),
    [
      'MiEOW TV contains the parts below, each under its own licence.',
      '=== react ===\n\nMIT License\n\nCopyright Meta',
      '=== Inter ===\n\nSIL Open Font License\n'
    ].join('\n\n')
  )
})

test('parts without a licence are named', () => {
  assert.deepEqual(
    namesWithoutLicence([
      { name: 'react', licence: 'MIT License' },
      { name: 'mystery', licence: null },
      { name: 'blank', licence: ' \n' }
    ]),
    ['mystery', 'blank']
  )
})

test('each package in the bundle is found once, with its scope', () => {
  assert.deepEqual(
    packageFolders([
      '/app/src/app/app.tsx',
      '/app/node_modules/react/index.js',
      '/app/node_modules/react/cjs/react.js',
      '/app/node_modules/@formatjs/bigdecimal/index.js',
      'C:\\app\\node_modules\\pretty-format\\node_modules\\ansi-styles\\index.js'
    ]),
    [
      '/app/node_modules/react',
      '/app/node_modules/@formatjs/bigdecimal',
      'C:/app/node_modules/pretty-format/node_modules/ansi-styles'
    ]
  )
})

test('a package is named without the folders it sits in', () => {
  assert.equal(
    packageName('C:/app/node_modules/pretty-format/node_modules/ansi-styles'),
    'ansi-styles'
  )
  assert.equal(
    packageName('/app/node_modules/@formatjs/bigdecimal'),
    '@formatjs/bigdecimal'
  )
})
