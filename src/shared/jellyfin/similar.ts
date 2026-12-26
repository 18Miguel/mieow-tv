import type { JellyfinClient } from './client.ts'
import type { MediaItem } from './types.ts'

type SimilarTo = (titleId: string) => Promise<readonly MediaItem[]>

function rememberSimilar(
  client: Pick<JellyfinClient, 'similarTitles' | 'titlesById'>,
  limit: number
): SimilarTo {
  const remembered = new Map<string, readonly string[]>()
  return async (titleId) => {
    const known = remembered.get(titleId)
    if (known) return client.titlesById(known)
    const found = await client.similarTitles(titleId, limit)
    remembered.set(
      titleId,
      found.map(({ Id }) => Id)
    )
    return found
  }
}

export { rememberSimilar, type SimilarTo }
