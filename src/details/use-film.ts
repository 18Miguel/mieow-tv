import { useCallback } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { useLoaded } from '@/titles/use-loaded.ts'

function useFilm(client: Pick<JellyfinClient, 'item'>, filmId: string) {
  return useLoaded(useCallback(() => client.item(filmId), [client, filmId]))
}

export { useFilm }
