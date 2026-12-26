import { type JellyfinClient, JellyfinError } from '@/shared/jellyfin/client.ts'

import { isDeclined } from './request-status.ts'
import { type SeerrDetails, detailsOf } from './seerr-details.ts'
import {
  type SeerrTitle,
  type TitleKey,
  type TitleKind,
  seerrTitle
} from './seerr-title.ts'
import type { OwnRequest, SeerrDetailsAnswer, SeerrResult } from './types.ts'

const ROOT = '/Litefin/Seerr'
const TIMEOUT_MS = 40_000
const REQUESTS_SHOWN = '20'
const PAGES_SEARCHED = ['1', '2', '3']
const NOTHING_DONE = 202
const MEDIA_TYPES: Readonly<Record<TitleKind, string>> = {
  film: 'movie',
  series: 'tv'
}
const IN_SEERR_LANGUAGE = { ignoreAppLanguage: 'true' }

type PictureSize = 'w300' | 'w1280'

interface Results {
  readonly results?: readonly SeerrResult[]
}

class SeerrRefusedError extends Error {
  readonly reason: string

  constructor(reason: string) {
    super(`Seerr refused: ${reason}`)
    this.name = 'SeerrRefusedError'
    this.reason = reason
  }
}

class SeerrClient {
  private readonly jellyfin: Pick<JellyfinClient, 'server' | 'send'>

  constructor(jellyfin: Pick<JellyfinClient, 'server' | 'send'>) {
    this.jellyfin = jellyfin
  }

  private async read<T>(
    path: string,
    query: Readonly<Record<string, string>> = {}
  ): Promise<T> {
    const parameters = new URLSearchParams({ ...query, ...IN_SEERR_LANGUAGE })
    const response = await this.jellyfin.send(
      'GET',
      `${ROOT}/${path}?${parameters.toString()}`,
      undefined,
      TIMEOUT_MS
    )
    if (!response.ok)
      throw new JellyfinError(response.status, `${ROOT}/${path}`)
    return response.json() as Promise<T>
  }

  private async titles(
    path: string,
    query?: Readonly<Record<string, string>>
  ): Promise<readonly SeerrTitle[]> {
    const { results = [] } = await this.read<Results>(path, query)
    return withoutRepeats(results.flatMap((result) => seerrTitle(result) ?? []))
  }

  async isAvailable(): Promise<boolean> {
    const { available = false } = await this.read<{
      readonly available?: boolean
    }>('Status')
    return available
  }

  async permissions(): Promise<number> {
    const { permissions = 0 } = await this.read<{
      readonly permissions?: number
    }>('User')
    return permissions
  }

  trending(): Promise<readonly SeerrTitle[]> {
    return this.titles('Discover/Trending')
  }

  popularFilms(): Promise<readonly SeerrTitle[]> {
    return this.titles('Discover/Movies')
  }

  popularSeries(): Promise<readonly SeerrTitle[]> {
    return this.titles('Discover/Tv')
  }

  upcomingFilms(): Promise<readonly SeerrTitle[]> {
    return this.titles('Discover/Movies/Upcoming')
  }

  upcomingSeries(): Promise<readonly SeerrTitle[]> {
    return this.titles('Discover/Tv/Upcoming')
  }

  async titlesMatching(query: string): Promise<{
    readonly films: readonly SeerrTitle[]
    readonly series: readonly SeerrTitle[]
  }> {
    const pages = await Promise.all(
      PAGES_SEARCHED.map((page) => this.titles('Search', { query, page }))
    )
    const titles = withoutRepeats(pages.flat())
    return {
      films: titles.filter(({ kind }) => kind === 'film'),
      series: titles.filter(({ kind }) => kind === 'series')
    }
  }

  async details({ kind, tmdbId }: TitleKey): Promise<SeerrDetails> {
    const path = kind === 'film' ? 'Movie' : 'Tv'
    return detailsOf(
      kind,
      await this.read<SeerrDetailsAnswer>(`${path}/${tmdbId}`)
    )
  }

  async ownRequests(): Promise<readonly SeerrTitle[]> {
    const { results = [] } = await this.read<{
      readonly results?: readonly OwnRequest[]
    }>('Requests', { take: REQUESTS_SHOWN })
    const newest = results.filter(
      (request, at) => results.findIndex(isSameTitle(request)) === at
    )
    const titles = await Promise.allSettled(
      newest.map((request) => this.requestedTitle(request))
    )
    return titles.flatMap((title) =>
      title.status === 'fulfilled' ? [title.value] : []
    )
  }

  private async requestedTitle(request: OwnRequest): Promise<SeerrTitle> {
    const { mediaType, tmdbId } = request.media
    const kind = mediaType === MEDIA_TYPES.film ? 'film' : 'series'
    const { title } = await this.details({ kind, tmdbId })
    return title.status === null && isDeclined(request)
      ? { ...title, status: 'declined' }
      : title
  }

  async request(
    { kind, tmdbId }: TitleKey,
    seasons: readonly number[]
  ): Promise<void> {
    const response = await this.jellyfin.send(
      'POST',
      `${ROOT}/Requests`,
      {
        MediaType: MEDIA_TYPES[kind],
        MediaId: tmdbId,
        ...(kind === 'series' && { Seasons: seasons })
      },
      TIMEOUT_MS
    )
    if (response.ok && response.status !== NOTHING_DONE) return
    const reason = await reasonIn(response)
    if (reason !== null) throw new SeerrRefusedError(reason)
    throw new JellyfinError(response.status, `${ROOT}/Requests`)
  }

  pictureUrl(path: string | null, size: PictureSize): string | null {
    return path && `${this.jellyfin.server}${ROOT}/Image/t/p/${size}${path}`
  }
}

function withoutRepeats(titles: readonly SeerrTitle[]): readonly SeerrTitle[] {
  return [...new Map(titles.map((title) => [title.Id, title])).values()]
}

function isSameTitle({ media }: OwnRequest) {
  return ({ media: other }: OwnRequest) =>
    other.mediaType === media.mediaType && other.tmdbId === media.tmdbId
}

async function reasonIn(response: Response): Promise<string | null> {
  try {
    const { message } = (await response.json()) as {
      readonly message?: unknown
    }
    return typeof message === 'string' && message !== '' ? message : null
  } catch {
    return null
  }
}

export { SeerrClient, SeerrRefusedError }
