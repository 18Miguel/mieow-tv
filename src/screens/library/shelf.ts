import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Listing } from '@/shared/jellyfin/listing.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { COLUMNS } from '@/widgets/titles/grid-columns.ts'

const PAGE = 100
const READ_AGAIN = 500
const NEAR_END = 10 * COLUMNS
const ON_SCREEN_BELOW = 2 * COLUMNS

type TitlesReader = Pick<JellyfinClient, 'titlesIn'>

interface Shelf {
  readonly titles: readonly MediaItem[]
  readonly read: number
  readonly total: number
}

function fillShelf(
  client: TitlesReader,
  listing: Listing,
  limit = PAGE
): Promise<Shelf> {
  return readShelf(client, listing, 0, limit)
}

async function readMore(
  client: TitlesReader,
  listing: Listing,
  shelf: Shelf,
  limit = PAGE
): Promise<Shelf> {
  const next = await readShelf(client, listing, shelf.read, limit)
  const known = new Set(shelf.titles.map(({ Id }) => Id))
  return {
    ...next,
    titles: [...shelf.titles, ...next.titles.filter(({ Id }) => !known.has(Id))]
  }
}

async function refreshShelf(
  client: TitlesReader,
  listing: Listing,
  shelf: Shelf,
  at: number
): Promise<Shelf> {
  const start = pageOf(at) * PAGE
  const fresh = await readShelf(client, listing, start, PAGE)
  if (!isSamePart(shelf, fresh, start))
    return readAgain(client, listing, shelf.read + PAGE)
  return {
    ...shelf,
    titles: [
      ...shelf.titles.slice(0, start),
      ...fresh.titles,
      ...shelf.titles.slice(start + PAGE)
    ]
  }
}

async function readAgain(
  client: TitlesReader,
  listing: Listing,
  upTo: number
): Promise<Shelf> {
  let shelf = await fillShelf(client, listing, READ_AGAIN)
  while (shelf.read < Math.min(upTo, shelf.total))
    shelf = await readMore(client, listing, shelf, READ_AGAIN)
  return shelf
}

async function readShelf(
  client: TitlesReader,
  listing: Listing,
  start: number,
  limit: number
): Promise<Shelf> {
  const { items, total } = await client.titlesIn(listing, { start, limit })
  const read = start + items.length
  return { titles: items, read, total: items.length === 0 ? read : total }
}

function isSamePart(shelf: Shelf, part: Shelf, start: number): boolean {
  const before = shelf.titles.slice(start, start + PAGE)
  return (
    shelf.total === part.total &&
    before.length === part.titles.length &&
    before.every(({ Id }, index) => Id === part.titles[index]?.Id)
  )
}

function pageOf(index: number): number {
  return Math.floor(index / PAGE)
}

function stalePage(
  { titles }: Shelf,
  at: number,
  freshPages: ReadonlySet<number>
): number | null {
  const last = Math.max(0, titles.length - 1)
  const onScreen = [at, at + ON_SCREEN_BELOW].map((index) =>
    pageOf(Math.min(index, last))
  )
  return onScreen.find((page) => !freshPages.has(page)) ?? null
}

function isRunningOut({ titles, read, total }: Shelf, at: number): boolean {
  return read < total && at > titles.length - NEAR_END
}

export {
  PAGE,
  fillShelf,
  isRunningOut,
  pageOf,
  readMore,
  refreshShelf,
  stalePage,
  type Shelf
}
