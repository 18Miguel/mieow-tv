import type { JellyfinClient } from './client.ts'
import type { MediaItem } from './types.ts'

const SPECIALS = 0

type SeriesReader = Pick<JellyfinClient, 'nextUp' | 'seasons' | 'episodes'>

interface Season {
  readonly season: MediaItem
  readonly episodes: readonly MediaItem[]
}

function isSeries({ Type }: Pick<MediaItem, 'Type'>): boolean {
  return Type === 'Series'
}

function isEpisode({ SeriesId }: Pick<MediaItem, 'SeriesId'>): boolean {
  return SeriesId !== undefined
}

function isMissing({ LocationType }: Pick<MediaItem, 'LocationType'>): boolean {
  return LocationType === 'Virtual'
}

function seriesOf(episode: MediaItem): MediaItem | null {
  const { SeriesId, SeriesName, Name } = episode
  if (SeriesId === undefined) return null
  return {
    ...parentPictures(episode),
    Id: SeriesId,
    Name: SeriesName ?? Name,
    Type: 'Series'
  }
}

function parentPictures({
  ParentBackdropItemId,
  ParentBackdropImageTags,
  ParentLogoItemId,
  ParentLogoImageTag
}: MediaItem): Partial<MediaItem> {
  return {
    ...(ParentBackdropItemId !== undefined && { ParentBackdropItemId }),
    ...(ParentBackdropImageTags && { ParentBackdropImageTags }),
    ...(ParentLogoItemId !== undefined && { ParentLogoItemId }),
    ...(ParentLogoImageTag !== undefined && { ParentLogoImageTag })
  }
}

async function seasonsOf(
  client: Pick<JellyfinClient, 'seasons' | 'episodes'>,
  seriesId: string
): Promise<readonly Season[]> {
  const [seasons, episodes] = await Promise.all([
    client.seasons(seriesId),
    client.episodes(seriesId)
  ])
  return specialsLast(seasons)
    .map((season) => ({
      season,
      episodes: inOrder(
        episodes.filter(({ SeasonId }) => SeasonId === season.Id)
      )
    }))
    .filter((season) => season.episodes.length > 0)
}

function specialsLast(seasons: readonly MediaItem[]): readonly MediaItem[] {
  return [
    ...seasons.filter((season) => !isSpecials(season)),
    ...seasons.filter(isSpecials)
  ]
}

function isSpecials({ IndexNumber }: Pick<MediaItem, 'IndexNumber'>): boolean {
  return IndexNumber === SPECIALS
}

function inOrder(episodes: readonly MediaItem[]): readonly MediaItem[] {
  return [...episodes].sort(
    (one, other) => (one.IndexNumber ?? 0) - (other.IndexNumber ?? 0)
  )
}

async function videoToPlay(
  client: SeriesReader,
  title: MediaItem
): Promise<MediaItem | null> {
  if (!isSeries(title)) return title
  return (
    (await client.nextUp(title.Id)) ?? (await firstEpisode(client, title.Id))
  )
}

async function firstEpisode(
  client: SeriesReader,
  seriesId: string
): Promise<MediaItem | null> {
  const seasons = await seasonsOf(client, seriesId)
  return (
    seasons
      .flatMap(({ episodes }) => episodes)
      .find((episode) => !isMissing(episode)) ?? null
  )
}

async function episodeAfter(
  client: Pick<JellyfinClient, 'seasons' | 'episodes'>,
  { Id, SeriesId }: Pick<MediaItem, 'Id' | 'SeriesId'>
): Promise<MediaItem | null> {
  if (SeriesId === undefined) return null
  const seasons = await seasonsOf(client, SeriesId)
  const current = seasons.find(({ episodes }) =>
    episodes.some((episode) => episode.Id === Id)
  )
  if (!current) return null
  const episodes = seasons
    .filter(({ season }) => isSpecials(season) === isSpecials(current.season))
    .flatMap((season) => season.episodes)
  const place = episodes.findIndex((episode) => episode.Id === Id)
  return (
    episodes.slice(place + 1).find((episode) => !isMissing(episode)) ?? null
  )
}

export {
  type Season,
  type SeriesReader,
  episodeAfter,
  isEpisode,
  isMissing,
  isSeries,
  seasonsOf,
  seriesOf,
  videoToPlay
}
