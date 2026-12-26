import { startingAt } from '@/shared/focus/moves.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'
import { usePlaces } from '@/shared/focus/use-places.ts'
import type { Library } from '@/shared/jellyfin/library.ts'
import { type Arrangement, NO_FILTERS } from '@/shared/jellyfin/listing.ts'

import { reorder, toggleFilter } from './arrangement-options.ts'
import { SORT, gridName } from './library-group.ts'
import {
  type LibraryState,
  arrangementOf,
  withArrangement
} from './library-state.ts'
import type { ChangeLibraryState } from './use-libraries.ts'

const SORT_MENU = 'library-sort'
const FILTER_MENU = 'library-filter'

interface Arranging {
  readonly arrangement: Arrangement
  readonly menu: typeof SORT_MENU | typeof FILTER_MENU | null
  readonly openMenu: (tool: string) => void
  readonly chooseSort: (key: string) => void
  readonly toggle: (key: string) => void
  readonly clearFilters: () => void
}

function useArranging(
  library: Pick<Library, 'id'> | null,
  state: Pick<LibraryState, 'arrangements'>,
  onChange: ChangeLibraryState
): Arranging {
  const sortMenu = useLayer(SORT_MENU)
  const filterMenu = useLayer(FILTER_MENU)
  const { forgetPlace } = usePlaces()
  const arrangement = arrangementOf(state, library?.id ?? null)

  const arrange = (change: (last: Arrangement) => Arrangement) => {
    if (!library) return
    onChange((last) => withArrangement(last, library.id, change))
    forgetPlace(gridName(library))
  }

  const openMenu = (tool: string) => {
    if (tool === SORT) sortMenu.open(startingAt(SORT_MENU, arrangement.sort))
    else filterMenu.open()
  }

  const chooseSort = (key: string) => {
    sortMenu.close()
    if (key !== arrangement.sort) arrange((last) => reorder(last, key))
  }

  const shownMenu = () => {
    if (sortMenu.isOpen) return SORT_MENU
    return filterMenu.isOpen ? FILTER_MENU : null
  }

  return {
    arrangement,
    menu: shownMenu(),
    openMenu,
    chooseSort,
    toggle: (key) =>
      arrange((last) => ({
        ...last,
        filters: toggleFilter(last.filters, key)
      })),
    clearFilters: () => arrange((last) => ({ ...last, filters: NO_FILTERS }))
  }
}

export { FILTER_MENU, SORT_MENU, useArranging, type Arranging }
