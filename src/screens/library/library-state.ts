import type { Library } from '@/shared/jellyfin/library.ts'
import { type Arrangement, NO_FILTERS } from '@/shared/jellyfin/listing.ts'

import { isFiltered } from './arrangement-options.ts'
import type { Shelf } from './shelf.ts'

interface LibraryState {
  readonly libraries: readonly Library[] | null
  readonly openId: string | null
  readonly shelves: Readonly<Record<string, Shelf | undefined>>
  readonly arrangements: Readonly<Record<string, Arrangement>>
  readonly genres: Readonly<Record<string, readonly string[]>>
}

const BY_NAME: Arrangement = {
  sort: 'name',
  isReversed: false,
  filters: NO_FILTERS
}

const NOTHING_READ: LibraryState = {
  libraries: null,
  openId: null,
  shelves: {},
  arrangements: {},
  genres: {}
}

function currentLibrary({ libraries, openId }: LibraryState): Library | null {
  return libraries?.find(({ id }) => id === openId) ?? libraries?.[0] ?? null
}

function arrangementOf(
  { arrangements }: Pick<LibraryState, 'arrangements'>,
  libraryId: string | null
): Arrangement {
  if (libraryId === null) return BY_NAME
  return arrangements[libraryId] ?? BY_NAME
}

function withArrangement(
  state: LibraryState,
  libraryId: string,
  change: (arrangement: Arrangement) => Arrangement
): LibraryState {
  const arrangement = change(arrangementOf(state, libraryId))
  return {
    ...state,
    arrangements: { ...state.arrangements, [libraryId]: arrangement },
    shelves: { ...state.shelves, [libraryId]: undefined }
  }
}

function hasNoMatches(
  state: Pick<LibraryState, 'arrangements' | 'shelves'>,
  libraryId: string
): boolean {
  const { filters } = arrangementOf(state, libraryId)
  return state.shelves[libraryId]?.titles.length === 0 && isFiltered(filters)
}

function withShelf(
  state: LibraryState,
  libraryId: string,
  readFor: Arrangement,
  shelf: Shelf
): LibraryState {
  if (arrangementOf(state, libraryId) !== readFor) return state
  return { ...state, shelves: { ...state.shelves, [libraryId]: shelf } }
}

function withGenres(
  state: LibraryState,
  libraryId: string,
  genres: readonly string[]
): LibraryState {
  return { ...state, genres: { ...state.genres, [libraryId]: genres } }
}

export {
  NOTHING_READ,
  arrangementOf,
  currentLibrary,
  hasNoMatches,
  withArrangement,
  withGenres,
  withShelf,
  type LibraryState
}
