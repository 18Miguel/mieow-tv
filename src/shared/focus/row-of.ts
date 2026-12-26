import type { FocusGroup } from './moves.ts'

function rowOf(
  name: string,
  items: readonly { readonly Id: string }[],
  startsAt?: string
): FocusGroup {
  return { kind: 'row', name, children: items.map(({ Id }) => Id), startsAt }
}

export { rowOf }
