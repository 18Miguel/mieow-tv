import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

import { bundleApp } from './bundle-app.mjs'

const dist = resolve(import.meta.dirname, '../dist')
mkdirSync(dist, { recursive: true })
await bundleApp({ out: resolve(dist, 'main.js') })
