import { useMemo } from 'react'

import type { Focused } from '@/shared/focus/moves.ts'
import { useFocus } from '@/shared/focus/use-focus.ts'
import { ALONG_THE_ROW, useHeldMoves } from '@/shared/focus/use-held-moves.ts'
import { usePlaces } from '@/shared/focus/use-places.ts'
import { type CastPerson, castOf } from '@/shared/jellyfin/cast.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { Season } from '@/shared/jellyfin/series.ts'
import type { SimilarTo } from '@/shared/jellyfin/similar.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { LAST_SKELETON_ROW } from '@/widgets/titles/row-list.tsx'

import { type CastCard, PORTRAIT_SIZE } from './cast-row.tsx'
import {
  BUTTONS,
  CAST,
  DETAILS,
  FAVOURITE,
  MAIN,
  MORE,
  SIMILAR,
  type Start,
  detailsGroup,
  rowsBelow,
  seasonColumn
} from './details-rows.ts'
import { useSimilar } from './use-similar.ts'

const CAST_SHOWN = 20
const NO_SEASONS: readonly Season[] = []
const NOTHING_BELOW = { seasons: [], cast: [], similar: [] }

interface Options extends Start {
  readonly client: Pick<JellyfinClient, 'portraitUrl'>
  readonly similarTo: SimilarTo
  readonly titleId: string
  readonly title: MediaItem | null
  readonly seasons?: readonly Season[]
  readonly isLoading: boolean
  readonly onMain: () => void
  readonly onFavourite: () => void
  readonly onMore: () => void
  readonly onEpisode?: (episode: MediaItem) => void
  readonly onHoldEpisode?: (episode: MediaItem) => void
  readonly onOpenTitle: (title: MediaItem) => void
  readonly onPlayTitle: (title: MediaItem) => void
  readonly onOpenPerson: (person: CastPerson) => void
}

function useDetailsRows({
  client,
  similarTo,
  titleId,
  title,
  seasons = NO_SEASONS,
  isLoading,
  canPlay,
  startsAt = null,
  onMain,
  onFavourite,
  onMore,
  onEpisode,
  onHoldEpisode,
  onOpenTitle,
  onPlayTitle,
  onOpenPerson
}: Options) {
  const similar = useSimilar(similarTo, titleId)
  const cast = useMemo(() => castCards(client, title), [client, title])
  const { keptIn, lastIn } = usePlaces()

  const last = lastIn(DETAILS)
  const wasBelow = last !== null && last !== BUTTONS
  const isLoadingRows = isLoading || (last === SIMILAR && similar.isLoading)
  const isReturning = wasBelow && isLoadingRows
  const canFocus = title !== null && !isReturning
  const rows =
    isLoadingRows || title === null
      ? NOTHING_BELOW
      : { seasons, cast, similar: similar.value ?? [] }
  const group = detailsGroup(rows, { canPlay, startsAt })

  const pressButton: Readonly<Partial<Record<string, () => void>>> = {
    [MAIN]: onMain,
    [FAVOURITE]: onFavourite,
    [MORE]: onMore
  }

  const select = ({ group: row, item, index }: Focused) => {
    const episode = episodeAt(rows.seasons, row, index)
    if (episode) onEpisode?.(episode)
    else if (row === BUTTONS) pressButton[item]?.()
    else if (row === CAST) onOpenPerson(cast[index]!)
    else if (row === SIMILAR) onOpenTitle(rows.similar[index]!)
  }

  const hold = (held: Focused) => {
    const episode = episodeAt(rows.seasons, held.group, held.index)
    if (episode) onHoldEpisode?.(episode)
    else select(held)
  }

  const { focused, isFocused, moveTo, startAgain } = useFocus({
    group: canFocus ? group : { ...group, children: [] },
    onSelect: select,
    onHold: onHoldEpisode && hold,
    onPlay: ({ group: row, index }) => {
      if (row === SIMILAR) onPlayTitle(rows.similar[index]!)
    }
  })

  useHeldMoves(ALONG_THE_ROW, moveTo)

  const isBelow = canFocus ? focused?.group !== BUTTONS : wasBelow
  const names = rowsBelow(rows)
  const nextRow = keptIn(seasonColumn(rows.seasons, startsAt)) ?? names[0]
  const currentRow = names.indexOf((isBelow ? focused?.group : nextRow) ?? '')

  return {
    rows,
    names,
    startsAt,
    focused,
    isFocused,
    startAgain,
    isBelow,
    isLoadingRows,
    isReturning,
    currentRow: isLoadingRows ? LAST_SKELETON_ROW : currentRow
  }
}

function castCards(
  client: Pick<JellyfinClient, 'portraitUrl'>,
  title: MediaItem | null
): readonly CastCard[] {
  return castOf(client, title ?? {}, {
    limit: CAST_SHOWN,
    pictureHeight: PORTRAIT_SIZE
  }).map((member, at) => ({ ...member, key: String(at) }))
}

function episodeAt(
  seasons: readonly Season[],
  seasonId: string,
  index: number
): MediaItem | undefined {
  return seasons.find(({ season }) => season.Id === seasonId)?.episodes[index]
}

type DetailsRows = ReturnType<typeof useDetailsRows>

export { useDetailsRows, type DetailsRows }
