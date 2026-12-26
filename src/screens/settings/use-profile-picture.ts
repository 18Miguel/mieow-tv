import { useCallback } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { useOptional } from '@/shared/use-optional.ts'

function useProfilePicture(
  client: Pick<JellyfinClient, 'profilePictureUrl'>
): string | null {
  return useOptional(
    useCallback(() => client.profilePictureUrl(), [client]),
    null,
    '[settings] no profile picture'
  )
}

export { useProfilePicture }
