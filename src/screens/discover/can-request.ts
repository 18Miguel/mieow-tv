import { mayRequest } from '@/shared/seerr/permissions.ts'
import type { SeerrDetails } from '@/shared/seerr/seerr-details.ts'

import { freeSeasons } from './season-choice.ts'

function canRequest(
  permissions: number,
  details: Pick<SeerrDetails, 'title' | 'seasons'>
): boolean {
  return mayRequest(permissions, details.title.kind) && hasMoreToAsk(details)
}

function hasMoreToAsk({
  title: { kind, status },
  seasons
}: Pick<SeerrDetails, 'title' | 'seasons'>): boolean {
  if (kind === 'series') return freeSeasons(seasons).length > 0
  return status === null || status === 'declined'
}

export { canRequest }
