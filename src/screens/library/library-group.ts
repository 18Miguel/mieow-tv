import type { FocusGroup } from '@/shared/focus/moves.ts'
import type { Library } from '@/shared/jellyfin/library.ts'
import { COLUMNS } from '@/widgets/titles/grid-columns.ts'

type LibraryId = Pick<Library, 'id'>

const LIBRARIES = 'libraries'
const ARRANGE = 'arrange-library'
const SORT = 'sort'
const FILTER = 'filter'
const NO_MATCHES = 'no-matches'
const CLEAR_FILTERS = 'clear-filters'

const NO_MATCHES_ROW: FocusGroup = {
  kind: 'row',
  name: NO_MATCHES,
  children: [CLEAR_FILTERS]
}

function gridName({ id }: LibraryId): string {
  return `titles-in-${id}`
}

function libraryGroup(
  libraries: readonly LibraryId[],
  current: LibraryId | null,
  titleIds: readonly string[],
  hasNoMatches: boolean
): FocusGroup {
  return {
    kind: 'column',
    name: 'library-content',
    children: [
      {
        kind: 'row',
        name: 'library-choices',
        children: [
          {
            kind: 'row',
            name: LIBRARIES,
            startsAt: current?.id,
            children: libraries.map(({ id }) => id)
          },
          {
            kind: 'row',
            name: ARRANGE,
            children: current ? [SORT, FILTER] : []
          }
        ]
      },
      ...(current
        ? [hasNoMatches ? NO_MATCHES_ROW : titleGrid(current, titleIds)]
        : [])
    ]
  }
}

function titleGrid(
  library: LibraryId,
  titleIds: readonly string[]
): FocusGroup {
  return {
    kind: 'grid',
    name: gridName(library),
    columns: COLUMNS,
    children: titleIds
  }
}

export {
  ARRANGE,
  CLEAR_FILTERS,
  FILTER,
  LIBRARIES,
  NO_MATCHES,
  SORT,
  gridName,
  libraryGroup,
  titleGrid
}
