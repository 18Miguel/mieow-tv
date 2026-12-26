import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import type { FindTitles } from '@/search-parts/start-search.ts'

function titlesInLibrary(
  client: Pick<JellyfinClient, 'titlesMatching'>
): FindTitles<MediaItem> {
  return async (term) => {
    const [films, series] = await Promise.all([
      client.titlesMatching(term, 'Movie'),
      client.titlesMatching(term, 'Series')
    ])
    return { films, series }
  }
}

export { titlesInLibrary }
