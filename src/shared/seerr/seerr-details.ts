import { type RequestStatus, seasonStatus } from './request-status.ts'
import { type SeerrTitle, type TitleKind, titleOf } from './seerr-title.ts'
import type { SeerrDetailsAnswer } from './types.ts'

const SPECIALS = 0

interface SeerrSeason {
  readonly number: number
  readonly name: string
  readonly status: RequestStatus | null
}

interface SeerrDetails {
  readonly title: SeerrTitle
  readonly minutes: number | null
  readonly genres: readonly string[]
  readonly seasons: readonly SeerrSeason[]
}

function detailsOf(kind: TitleKind, answer: SeerrDetailsAnswer): SeerrDetails {
  const { runtime, genres = [], seasons = [], mediaInfo = {} } = answer
  return {
    title: titleOf(kind, answer),
    minutes: runtime || null,
    genres: genres.map(({ name }) => name),
    seasons: seasons
      .filter(
        ({ seasonNumber, episodeCount }) =>
          seasonNumber !== SPECIALS && episodeCount !== 0
      )
      .map(({ seasonNumber, name }) => ({
        number: seasonNumber,
        name,
        status: seasonStatus(mediaInfo, seasonNumber)
      }))
  }
}

export { detailsOf, type SeerrDetails, type SeerrSeason }
