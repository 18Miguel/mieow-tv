import type { MediaItem } from './types.ts'

function isFilm({ Type }: Pick<MediaItem, 'Type'>): boolean {
  return Type === 'Movie'
}

export { isFilm }
