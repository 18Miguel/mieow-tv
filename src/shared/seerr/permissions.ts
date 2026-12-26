import type { TitleKind } from './seerr-title.ts'

const ADMIN = 2
const REQUEST_ANY = 32
const REQUEST: Readonly<Record<TitleKind, number>> = {
  film: 262_144,
  series: 524_288
}

function mayRequest(permissions: number, kind: TitleKind): boolean {
  return (permissions & (ADMIN | REQUEST_ANY | REQUEST[kind])) !== 0
}

export { mayRequest }
