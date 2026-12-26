interface SeerrMedia {
  readonly status?: number
  readonly downloadStatus?: readonly unknown[]
  readonly jellyfinMediaId?: string | null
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
  readonly posterPath?: string | null
  readonly backdropPath?: string | null
  readonly mediaInfo?: SeerrMedia
}

export type { SeerrMedia, SeerrResult }
