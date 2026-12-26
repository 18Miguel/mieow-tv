import { isFilm } from '@/shared/jellyfin/film.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

function offersSimilarAtEnd(
  item: Pick<MediaItem, 'Type'>,
  similar: readonly Pick<MediaItem, 'Id'>[]
): boolean {
  return isFilm(item) && similar.length > 0
}

export { offersSimilarAtEnd }
