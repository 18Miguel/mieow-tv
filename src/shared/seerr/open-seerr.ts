import type { JellyfinClient } from '@/shared/jellyfin/client.ts'

import { SeerrClient } from './client.ts'

interface SeerrAccess {
  readonly seerr: SeerrClient
  readonly permissions: number
}

async function openSeerr(
  jellyfin: Pick<JellyfinClient, 'server' | 'send'>
): Promise<SeerrAccess | null> {
  const seerr = new SeerrClient(jellyfin)
  try {
    if (!(await seerr.isAvailable())) return null
    const permissions = await seerr.permissions()
    return permissions > 0 ? { seerr, permissions } : null
  } catch {
    return null
  }
}

export { openSeerr, type SeerrAccess }
