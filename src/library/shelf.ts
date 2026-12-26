import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Library } from '@/jellyfin/library.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { COLUMNS } from '@/titles/grid-columns.ts'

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
  library: Library,
  limit = PAGE
): Promise<Shelf> {
  return readShelf(client, library, 0, limit)
}

async function readMore(
  client: TitlesReader,
  library: Library,
  shelf: Shelf,
  limit = PAGE
): Promise<Shelf> {
  const next = await readShelf(client, library, shelf.read, limit)
  const known = new Set(shelf.titles.map(({ Id }) => Id))
  return {
    ...next,
    titles: [...shelf.titles, ...next.titles.filter(({ Id }) => !known.has(Id))]
  }
}

async function refreshShelf(
  client: TitlesReader,
  library: Library,
  shelf: Shelf,
  at: number
): Promise<Shelf> {
  const start = pageOf(at) * PAGE
  const fresh = await readShelf(client, library, start, PAGE)
  if (!isSamePart(shelf, fresh, start))
    return readAgain(client, library, shelf.read + PAGE)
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
  library: Library,
  upTo: number
): Promise<Shelf> {
  let shelf = await fillShelf(client, library, READ_AGAIN)
  while (shelf.read < Math.min(upTo, shelf.total))
    shelf = await readMore(client, library, shelf, READ_AGAIN)
  return shelf
}

async function readShelf(
  client: TitlesReader,
  { id, holds }: Library,
  start: number,
  limit: number
): Promise<Shelf> {
  const { items, total } = await client.titlesIn(id, {
    itemType: holds,
    start,
    limit
  })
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
