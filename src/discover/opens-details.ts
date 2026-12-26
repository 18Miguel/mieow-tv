import type { MediaItem } from '@/jellyfin/types.ts'
import { mayRequest } from '@/seerr/permissions.ts'
import { type SeerrTitle, inLibrary } from '@/seerr/seerr-title.ts'

function opensDetails(
  title: SeerrTitle,
  permissions: number
): MediaItem | null {
  const mayLackSeasons =
    title.status === 'partly-available' && mayRequest(permissions, title.kind)
  return mayLackSeasons ? null : inLibrary(title)
}

export { opensDetails }
