interface SeerrSeason {
  readonly seasonNumber: number
  readonly status?: number
}

interface SeerrRequest {
  readonly status: number
  readonly is4k?: boolean
  readonly seasons?: readonly SeerrSeason[]
}

interface SeerrMedia {
  readonly status?: number
  readonly downloadStatus?: readonly unknown[]
  readonly jellyfinMediaId?: string | null
  readonly seasons?: readonly SeerrSeason[]
  readonly requests?: readonly SeerrRequest[]
}

interface SeerrResult {
  readonly id: number
  readonly mediaType?: string
  readonly title?: string
  readonly name?: string
  readonly overview?: string
  readonly releaseDate?: string
  readonly firstAirDate?: string
  readonly voteAverage?: number
  readonly backdropPath?: string | null
  readonly mediaInfo?: SeerrMedia
}

interface SeerrDetailsAnswer extends SeerrResult {
  readonly runtime?: number
  readonly genres?: readonly { readonly name: string }[]
  readonly seasons?: readonly {
    readonly seasonNumber: number
    readonly name: string
    readonly episodeCount?: number
  }[]
}

interface OwnRequest {
  readonly status: number
  readonly media: { readonly mediaType: string; readonly tmdbId: number }
}

export type {
  OwnRequest,
  SeerrDetailsAnswer,
  SeerrMedia,
  SeerrRequest,
  SeerrResult
}
