import type { Library } from '@/jellyfin/library.ts'

import type { Shelf } from './shelf.ts'

interface LibraryState {
  readonly libraries: readonly Library[] | null
  readonly openId: string | null
  readonly shelves: Readonly<Record<string, Shelf>>
}

const NOTHING_READ: LibraryState = {
  libraries: null,
  openId: null,
  shelves: {}
}

function currentLibrary({ libraries, openId }: LibraryState): Library | null {
  return libraries?.find(({ id }) => id === openId) ?? libraries?.[0] ?? null
}

function withShelf(
  state: LibraryState,
  libraryId: string,
  shelf: Shelf
): LibraryState {
  return { ...state, shelves: { ...state.shelves, [libraryId]: shelf } }
}

export { NOTHING_READ, currentLibrary, withShelf, type LibraryState }
