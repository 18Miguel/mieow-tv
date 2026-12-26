import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadConfig, runBuild } from 'metro';

const root = resolve(import.meta.dirname, '..');
mkdirSync(resolve(root, 'dist'), { recursive: true });
process.env.NODE_ENV ??= 'production';
const config = await loadConfig({ cwd: root, config: resolve(root, 'metro.config.mjs') });
await runBuild(config, {
  entry: 'index.ts',
  platform: 'tizen',
  dev: false,
  minify: true,
  out: resolve(root, 'dist/main.js'),
});
