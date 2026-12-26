import type { JellyfinClient } from '@/shared/jellyfin/client.ts'

function endSession(client: Pick<JellyfinClient, 'signOut'>): void {
  client
    .signOut()
    .catch((error: unknown) =>
      console.warn('[session] not ended on the server', error)
    )
}

export { endSession }
