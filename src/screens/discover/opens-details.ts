import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { mayRequest } from '@/shared/seerr/permissions.ts'
import { type SeerrTitle, inLibrary } from '@/shared/seerr/seerr-title.ts'

function opensDetails(
  title: SeerrTitle,
  permissions: number
): MediaItem | null {
  const mayLackSeasons =
    title.status === 'partly-available' && mayRequest(permissions, title.kind)
  return mayLackSeasons ? null : inLibrary(title)
}

export { opensDetails }
