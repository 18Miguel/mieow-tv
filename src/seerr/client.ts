import { type JellyfinClient, JellyfinError } from '@/jellyfin/client.ts'

import { type SeerrTitle, seerrTitle } from './seerr-title.ts'
import type { SeerrResult } from './types.ts'

const ROOT = '/Litefin/Seerr'
const TIMEOUT_MS = 40_000
const IN_SEERR_LANGUAGE = { ignoreAppLanguage: 'true' }

type PictureSize = 'w300' | 'w1280'

interface Results {
  readonly results?: readonly SeerrResult[]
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

  private async titles(path: string): Promise<readonly SeerrTitle[]> {
    const { results = [] } = await this.read<Results>(path)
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

  pictureUrl(path: string | null, size: PictureSize): string | null {
    return path && `${this.jellyfin.server}${ROOT}/Image/t/p/${size}${path}`
  }
}

function withoutRepeats(titles: readonly SeerrTitle[]): readonly SeerrTitle[] {
  return [...new Map(titles.map((title) => [title.Id, title])).values()]
}

export { SeerrClient }
