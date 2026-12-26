import { registerHooks } from 'node:module'

const ALIAS = '@/'
const source = new URL('../src/', import.meta.url)

registerHooks({
  resolve: (name, context, resolveNext) =>
    resolveNext(
      name.startsWith(ALIAS)
        ? new URL(name.slice(ALIAS.length), source).href
        : name,
      context
    )
})
