import type { Size } from '@/shared/size.ts'

import type { JellyfinClient } from './client.ts'
import type { TrickplayInfo } from './types.ts'

interface Trickplay {
  readonly tile: Size
  readonly columns: number
  readonly rows: number
  readonly tileCount: number
  readonly secondsPerTile: number
  readonly sheetUrls: readonly string[]
}

async function findTrickplay(
  client: Pick<JellyfinClient, 'item' | 'trickplaySheetUrl'>,
  itemId: string,
  sourceId: string,
  previewWidth: number
): Promise<Trickplay | null> {
  const { Trickplay: bySource } = await client.item(itemId)
  const info = bestFor(
    previewWidth,
    Object.values(bySource?.[sourceId] ?? {}).filter(isUsable)
  )
  if (!info) return null
  const sheets = Math.ceil(
    info.ThumbnailCount / (info.TileWidth * info.TileHeight)
  )
  return {
    tile: { width: info.Width, height: info.Height },
    columns: info.TileWidth,
    rows: info.TileHeight,
    tileCount: info.ThumbnailCount,
    secondsPerTile: info.Interval / 1000,
    sheetUrls: Array.from({ length: sheets }, (_, sheet) =>
      client.trickplaySheetUrl(itemId, sourceId, info.Width, sheet)
    )
  }
}

function isUsable(info: TrickplayInfo): boolean {
  return info.ThumbnailCount > 0 && info.Interval > 0
}

function bestFor(
  previewWidth: number,
  choices: readonly TrickplayInfo[]
): TrickplayInfo | undefined {
  const widths = choices.map(({ Width }) => Width)
  const wideEnough = widths.filter((width) => width >= previewWidth)
  const best =
    wideEnough.length > 0 ? Math.min(...wideEnough) : Math.max(...widths)
  return choices.find(({ Width }) => Width === best)
}

interface Tile {
  readonly sheet: number
  readonly column: number
  readonly row: number
}

function tileAt(
  {
    columns,
    rows,
    tileCount,
    secondsPerTile
  }: Pick<Trickplay, 'columns' | 'rows' | 'tileCount' | 'secondsPerTile'>,
  seconds: number
): Tile {
  const index = Math.min(Math.floor(seconds / secondsPerTile), tileCount - 1)
  const indexInSheet = index % (columns * rows)
  return {
    sheet: Math.floor(index / (columns * rows)),
    column: indexInSheet % columns,
    row: Math.floor(indexInSheet / columns)
  }
}

export { findTrickplay, tileAt, type Trickplay, type Tile }
