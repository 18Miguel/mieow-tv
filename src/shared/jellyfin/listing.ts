import type { Library } from './library.ts'

type Sort = 'name' | 'released' | 'rating'

interface Filters {
  readonly unwatched: boolean
  readonly favourites: boolean
  readonly genres: readonly string[]
}

interface Arrangement {
  readonly sort: Sort
  readonly isReversed: boolean
  readonly filters: Filters
}

interface Listing extends Arrangement {
  readonly library: Pick<Library, 'id' | 'holds'>
}

type Query = Readonly<Record<string, string>>

const NO_FILTERS: Filters = { unwatched: false, favourites: false, genres: [] }

function listingQuery({ library, sort, isReversed, filters }: Listing): Query {
  return {
    parentId: library.id,
    includeItemTypes: library.holds,
    recursive: 'true',
    ...sortQuery(sort, isReversed),
    ...filterQuery(filters)
  }
}

function sortQuery(sort: Sort, isReversed: boolean): Query {
  switch (sort) {
    case 'name':
      return {
        sortBy: 'SortName',
        sortOrder: isReversed ? 'Descending' : 'Ascending'
      }
    case 'released':
      return highestFirst('PremiereDate', isReversed)
    case 'rating':
      return highestFirst('CommunityRating', isReversed)
  }
}

function highestFirst(field: string, isReversed: boolean): Query {
  return {
    sortBy: `${field},SortName`,
    sortOrder: `${isReversed ? 'Ascending' : 'Descending'},Ascending`
  }
}

function filterQuery({ unwatched, favourites, genres }: Filters): Query {
  return {
    ...(unwatched && { isPlayed: 'false' }),
    ...(favourites && { isFavorite: 'true' }),
    ...(genres.length > 0 && { genres: genres.join('|') })
  }
}

export {
  NO_FILTERS,
  listingQuery,
  type Arrangement,
  type Filters,
  type Listing,
  type Sort
}
