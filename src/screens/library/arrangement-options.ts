import type { Arrangement, Filters, Sort } from '@/shared/jellyfin/listing.ts'
import type { Strings } from '@/shared/language/strings.ts'
import type { Option } from '@/shared/ui/option.ts'

const SORTS: readonly Sort[] = ['name', 'released', 'rating']
const REVERSED = 'reversed'
const UNWATCHED = 'unwatched'
const FAVOURITES = 'favourites'
const GENRE = 'genre:'
const NAMES_SHOWN = 2

function sortOptions({
  sorts,
  reverseOrder
}: Pick<Strings, 'sorts' | 'reverseOrder'>): readonly Option[] {
  return [
    ...SORTS.map((sort) => ({ key: sort, label: sorts[sort] })),
    { key: REVERSED, label: reverseOrder }
  ]
}

function tickedOrder({
  sort,
  isReversed
}: Pick<Arrangement, 'sort' | 'isReversed'>): readonly string[] {
  return isReversed ? [sort, REVERSED] : [sort]
}

function reorder(arrangement: Arrangement, key: string): Arrangement {
  if (key === REVERSED)
    return { ...arrangement, isReversed: !arrangement.isReversed }
  const sort = SORTS.find((known) => known === key)
  return sort ? { ...arrangement, sort } : arrangement
}

function filterOptions(
  genres: readonly string[],
  { unwatched, favourites }: Pick<Strings, 'unwatched' | 'favourites'>
): readonly Option[] {
  return [
    { key: UNWATCHED, label: unwatched },
    { key: FAVOURITES, label: favourites },
    ...genres.map((genre) => ({ key: GENRE + genre, label: genre }))
  ]
}

function tickedFilters({
  unwatched,
  favourites,
  genres
}: Filters): readonly string[] {
  return [
    ...(unwatched ? [UNWATCHED] : []),
    ...(favourites ? [FAVOURITES] : []),
    ...genres.map((genre) => GENRE + genre)
  ]
}

function toggleFilter(filters: Filters, key: string): Filters {
  if (key === UNWATCHED) return { ...filters, unwatched: !filters.unwatched }
  if (key === FAVOURITES) return { ...filters, favourites: !filters.favourites }
  return {
    ...filters,
    genres: toggled(filters.genres, key.slice(GENRE.length))
  }
}

function toggled(names: readonly string[], name: string): readonly string[] {
  return names.includes(name)
    ? names.filter((kept) => kept !== name)
    : [...names, name]
}

function isFiltered(filters: Filters): boolean {
  return tickedFilters(filters).length > 0
}

function arrangementLabels(
  { sort, isReversed, filters }: Arrangement,
  strings: Strings
): { readonly sort: string; readonly filter: string } {
  const ticked = tickedFilters(filters)
  const names = filterOptions(filters.genres, strings)
    .filter(({ key }) => ticked.includes(key))
    .map(({ label }) => label)
  const order = strings.sorts[sort]
  return {
    sort: strings.sortBy(isReversed ? strings.reversed(order) : order),
    filter:
      names.length === 0 ? strings.filter : strings.filterBy(shortList(names))
  }
}

function shortList(names: readonly string[]): string {
  const shown = names.slice(0, NAMES_SHOWN).join(', ')
  const others = names.length - NAMES_SHOWN
  return others > 0 ? `${shown} +${others}` : shown
}

export {
  arrangementLabels,
  filterOptions,
  isFiltered,
  reorder,
  sortOptions,
  tickedFilters,
  tickedOrder,
  toggleFilter
}
