import { resolve } from 'node:path'

import { loadConfig, runBuild } from 'metro'

const root = resolve(import.meta.dirname, '..')

async function bundleApp({ out, sourceMap = false }) {
  process.env.NODE_ENV ??= 'production'
  const config = await loadConfig({
    cwd: root,
    config: resolve(root, 'metro.config.mjs')
  })
  return runBuild(config, {
    entry: 'index.ts',
    platform: 'tizen',
    dev: false,
    minify: true,
    out,
    sourceMap
  })
}

export { bundleApp }
