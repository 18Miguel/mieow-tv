import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { Strings } from '@/shared/language/strings.ts'

function episodeCode(
  {
    ParentIndexNumber: season,
    IndexNumber: episode
  }: Pick<MediaItem, 'ParentIndexNumber' | 'IndexNumber'>,
  strings: Pick<Strings, 'episodeCode'>
): string | null {
  return season === undefined || episode === undefined
    ? null
    : strings.episodeCode(season, episode)
}

export { episodeCode }
