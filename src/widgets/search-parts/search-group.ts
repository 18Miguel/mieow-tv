import type { FocusGroup, Focused } from '@/shared/focus/moves.ts'
import { rowOf } from '@/shared/focus/row-of.ts'

import type { Found } from './start-search.ts'

const SEARCH_CONTENT = 'search-content'
const SEARCH_FIELD = 'search-field'
const RESULT_ROWS = ['films', 'series'] as const

type ResultRowName = (typeof RESULT_ROWS)[number]

interface Titled {
  readonly Id: string
}

interface ResultRow<Title extends Titled> {
  readonly name: ResultRowName
  readonly titles: readonly Title[]
  readonly group: FocusGroup
}

function resultRows<Title extends Titled>(
  found: Found<Title> | null
): readonly ResultRow<Title>[] {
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

function searchGroup(found: Found<Titled> | null): FocusGroup {
  return {
    kind: 'column',
    name: SEARCH_CONTENT,
    children: [SEARCH_FIELD, ...resultRows(found).map(({ group }) => group)]
  }
}

function titleAt<Title extends Titled>(
  found: Found<Title> | null,
  focused: Pick<Focused, 'group' | 'index'> | null
): Title | null {
  const row = resultRows(found).find(
    ({ group }) => group.name === focused?.group
  )
  return (focused && row?.titles[focused.index]) ?? null
}

export {
  SEARCH_CONTENT,
  SEARCH_FIELD,
  resultRows,
  searchGroup,
  titleAt,
  type ResultRow,
  type Titled
}
