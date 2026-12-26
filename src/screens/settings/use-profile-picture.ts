import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'

function useProfilePicture(
  client: Pick<JellyfinClient, 'profilePictureUrl'>
): string | null {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let wanted = true
    client.profilePictureUrl().then(
      (found) => {
        if (wanted) setUrl(found)
      },
      (error: unknown) => console.warn('[settings] no profile picture', error)
    )
    return () => {
      wanted = false
    }
  }, [client])

  return url
}

export { useProfilePicture }
