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

function isMissing({ LocationType }: Pick<MediaItem, 'LocationType'>): boolean {
  return LocationType === 'Virtual'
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
    ...seasons.filter(({ IndexNumber }) => IndexNumber !== SPECIALS),
    ...seasons.filter(({ IndexNumber }) => IndexNumber === SPECIALS)
  ]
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

export {
  type Season,
  type SeriesReader,
  isMissing,
  isSeries,
  seasonsOf,
  videoToPlay
}
