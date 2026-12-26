import type { FocusGroup, Places } from '@/shared/focus/moves.ts'
import { startingAt } from '@/shared/focus/moves.ts'
import { rowOf } from '@/shared/focus/row-of.ts'
import type { Season } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

const DETAILS = 'details'
const BUTTONS = 'details-buttons'
const MAIN = 'main'
const FAVOURITE = 'favourite'
const MORE = 'more'
const SEASONS = 'seasons'
const CAST = 'cast'
const SIMILAR = 'similar'

interface Rows {
  readonly seasons: readonly Season[]
  readonly cast: readonly { readonly key: string }[]
  readonly similar: readonly MediaItem[]
}

interface Start {
  readonly canPlay: boolean
  readonly startsAt?: Pick<MediaItem, 'Id' | 'SeasonId'> | null
}

function buttonRow(canPlay: boolean): FocusGroup {
  return {
    kind: 'row',
    name: BUTTONS,
    children: canPlay ? [MAIN, FAVOURITE, MORE] : [FAVOURITE, MORE]
  }
}

function episodeRow(
  { season, episodes }: Season,
  startsAt: Start['startsAt']
): FocusGroup {
  return rowOf(season.Id, episodes, startsAt?.Id)
}

function seasonColumn(
  seasons: readonly Season[],
  startsAt: Start['startsAt']
): FocusGroup {
  return {
    kind: 'column',
    name: SEASONS,
    children: seasons.map((season) => episodeRow(season, startsAt)),
    startsAt: startsAt?.SeasonId
  }
}

function placesAtEpisode({
  Id,
  SeasonId
}: Pick<MediaItem, 'Id' | 'SeasonId'>): Places {
  if (SeasonId === undefined) return {}
  return {
    [DETAILS]: { key: SEASONS, index: 1 },
    ...startingAt(SEASONS, SeasonId),
    ...startingAt(SeasonId, Id)
  }
}

function castRow(cast: Rows['cast']): FocusGroup {
  return { kind: 'row', name: CAST, children: cast.map(({ key }) => key) }
}

function detailsGroup(
  { seasons, cast, similar }: Rows,
  { canPlay, startsAt }: Start
): FocusGroup {
  return {
    kind: 'column',
    name: DETAILS,
    children: [
      buttonRow(canPlay),
      seasonColumn(seasons, startsAt),
      castRow(cast),
      rowOf(SIMILAR, similar)
    ]
  }
}

function rowsBelow({ seasons, cast, similar }: Rows): readonly string[] {
  return [
    ...seasons.map(({ season }) => season.Id),
    ...(cast.length > 0 ? [CAST] : []),
    ...(similar.length > 0 ? [SIMILAR] : [])
  ]
}

export {
  BUTTONS,
  CAST,
  DETAILS,
  FAVOURITE,
  MAIN,
  MORE,
  SIMILAR,
  castRow,
  detailsGroup,
  episodeRow,
  placesAtEpisode,
  rowsBelow,
  seasonColumn,
  type Rows,
  type Start
}
