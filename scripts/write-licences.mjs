import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { bundleApp } from './bundle-app.mjs'
import {
  licencesText,
  namesWithoutLicence,
  packageFolders,
  packageName
} from './licences.ts'

const LICENCE_FILE = /^(licen[cs]e|copying)/i
const UNDER_REACT_NATIVE_LICENCE = [
  '@react-native-tvos/virtualized-lists',
  '@react-native/asset-utils',
  '@react-native/js-polyfills',
  '@react-native/normalize-colors',
  'metro-runtime'
]
const FONTS = {
  Inter: 'assets/fonts/inter-licence.txt',
  'MiEOW Reading': 'assets/fonts/mieow-reading-licence.txt'
}
const root = resolve(import.meta.dirname, '..')
const out = process.argv[2]

if (out) await writeLicences(out)
else fail('Say which file to write the licences to.')

async function writeLicences(file) {
  const parts = [...(await packageParts()), ...fontParts()]
  const missing = namesWithoutLicence(parts)
  if (missing.length > 0)
    fail(`No licence text found for: ${missing.join(', ')}`)
  else writeFileSync(file, licencesText(parts))
}

async function packageParts() {
  const files = [...installedFiles(), ...(await bundledFiles())]
  return packageFolders(files)
    .sort()
    .map((folder) => ({
      name: packageName(folder),
      licence: licenceIn(licenceFolder(folder))
    }))
}

function installedFiles() {
  const { dependencies } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8')
  )
  return Object.keys(dependencies).map(installed)
}

async function bundledFiles() {
  const folder = mkdtempSync(join(tmpdir(), 'mieow-licences-'))
  try {
    const { map } = await bundleApp({
      out: join(folder, 'main.js'),
      sourceMap: true
    })
    const { sections, sources } = JSON.parse(map)
    return sections ? sections.flatMap((each) => each.map.sources) : sources
  } finally {
    rmSync(folder, { recursive: true })
  }
}

function licenceFolder(folder) {
  return UNDER_REACT_NATIVE_LICENCE.includes(packageName(folder))
    ? installed('react-native')
    : folder
}

function licenceIn(folder) {
  const file = readdirSync(folder).find((each) => LICENCE_FILE.test(each))
  return file ? readFileSync(join(folder, file), 'utf8') : null
}

function fontParts() {
  return Object.entries(FONTS).map(([name, file]) => ({
    name,
    licence: readFileSync(join(root, file), 'utf8')
  }))
}

function installed(name) {
  return join(root, 'node_modules', name)
}

function fail(problem) {
  console.error(problem)
  process.exitCode = 1
}
