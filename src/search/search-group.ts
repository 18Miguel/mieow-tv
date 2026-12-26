import type { FocusGroup, Focused } from '@/focus/moves.ts'
import { rowOf } from '@/focus/row-of.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import type { Found } from './start-search.ts'

const SEARCH_CONTENT = 'search-content'
const SEARCH_FIELD = 'search-field'
const RESULT_ROWS = ['films', 'series'] as const

type ResultRowName = (typeof RESULT_ROWS)[number]

interface ResultRow {
  readonly name: ResultRowName
  readonly titles: readonly MediaItem[]
  readonly group: FocusGroup
}

function resultRows(found: Found | null): readonly ResultRow[] {
  if (!found) return []
  return RESULT_ROWS.filter((name) => found[name].length > 0).map((name) => ({
    name,
    titles: found[name],
    group: rowOf(groupName(name, found.term), found[name])
  }))
}

function groupName(row: ResultRowName, term: string): string {
  return `${row} matching ${term}`
}

function searchGroup(found: Found | null): FocusGroup {
  return {
    kind: 'column',
    name: SEARCH_CONTENT,
    children: [SEARCH_FIELD, ...resultRows(found).map(({ group }) => group)]
  }
}

function titleAt(
  found: Found | null,
  focused: Pick<Focused, 'group' | 'index'> | null
): MediaItem | null {
  const row = resultRows(found).find(
    ({ group }) => group.name === focused?.group
  )
  return (focused && row?.titles[focused.index]) ?? null
}

export { SEARCH_CONTENT, SEARCH_FIELD, resultRows, searchGroup, titleAt }
