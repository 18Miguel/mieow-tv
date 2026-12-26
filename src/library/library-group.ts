import type { FocusGroup } from '@/focus/moves.ts'
import type { Library } from '@/jellyfin/library.ts'
import { COLUMNS } from '@/titles/grid-columns.ts'

type LibraryId = Pick<Library, 'id'>

const LIBRARIES = 'libraries'

function gridName({ id }: LibraryId): string {
  return `titles-in-${id}`
}

function libraryGroup(
  libraries: readonly LibraryId[],
  current: LibraryId | null,
  titleIds: readonly string[]
): FocusGroup {
  return {
    kind: 'column',
    name: 'library-content',
    children: [
      {
        kind: 'row',
        name: LIBRARIES,
        startsAt: current?.id,
        children: libraries.map(({ id }) => id)
      },
      ...(current ? [titleGrid(current, titleIds)] : [])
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

export { LIBRARIES, gridName, libraryGroup, titleGrid }
