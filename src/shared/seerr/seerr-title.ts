import type { MediaItem } from '@/shared/jellyfin/types.ts'

import { type RequestStatus, requestStatus } from './request-status.ts'
import type { SeerrResult } from './types.ts'

const KINDS: Readonly<Record<string, TitleKind>> = {
  movie: 'film',
  tv: 'series'
}

type TitleKind = 'film' | 'series'

interface SeerrTitle {
  readonly Id: string
  readonly kind: TitleKind
  readonly tmdbId: number
  readonly name: string
  readonly overview: string | null
  readonly year: number | null
  readonly rating: number | null
  readonly backdropPath: string | null
  readonly status: RequestStatus | null
  readonly libraryId: string | null
}

type TitleKey = Pick<SeerrTitle, 'kind' | 'tmdbId'>

function seerrTitle(result: SeerrResult): SeerrTitle | null {
  const kind = KINDS[result.mediaType ?? '']
  return kind ? titleOf(kind, result) : null
}

function titleOf(
  kind: TitleKind,
  {
    id,
    title,
    name,
    overview,
    releaseDate,
    firstAirDate,
    voteAverage,
    backdropPath,
    mediaInfo
  }: SeerrResult
): SeerrTitle {
  const status = mediaInfo ? requestStatus(mediaInfo) : null
  return {
    Id: `${kind} ${id}`,
    kind,
    tmdbId: id,
    name: title ?? name ?? '',
    overview: overview || null,
    year: yearOf(releaseDate ?? firstAirDate),
    rating: voteAverage || null,
    backdropPath: backdropPath ?? null,
    status,
    libraryId: hasFiles(status) ? (mediaInfo?.jellyfinMediaId ?? null) : null
  }
}

function yearOf(date: string | undefined): number | null {
  return Number(date?.slice(0, 4)) || null
}

function hasFiles(status: RequestStatus | null): boolean {
  return status === 'available' || status === 'partly-available'
}

function inLibrary({
  libraryId,
  name,
  kind
}: Pick<SeerrTitle, 'libraryId' | 'name' | 'kind'>): MediaItem | null {
  if (libraryId === null) return null
  return {
    Id: libraryId,
    Name: name,
    Type: kind === 'film' ? 'Movie' : 'Series'
  }
}

function isSettled({
  status,
  libraryId
}: Pick<SeerrTitle, 'status' | 'libraryId'>): boolean {
  return status === null || (status === 'available' && libraryId !== null)
}

export {
  inLibrary,
  isSettled,
  seerrTitle,
  titleOf,
  type SeerrTitle,
  type TitleKey,
  type TitleKind
}
