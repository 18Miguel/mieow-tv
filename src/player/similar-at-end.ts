import { isFilm } from '@/jellyfin/film.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

function offersSimilarAtEnd(
  item: Pick<MediaItem, 'Type'>,
  similar: readonly Pick<MediaItem, 'Id'>[]
): boolean {
  return isFilm(item) && similar.length > 0
}

export { offersSimilarAtEnd }
