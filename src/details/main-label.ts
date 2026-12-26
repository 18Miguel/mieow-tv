import { canResume } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import type { Strings } from '@/language/strings.ts'

type Playable = Pick<
  MediaItem,
  'ParentIndexNumber' | 'IndexNumber' | 'UserData'
>

type Wording = Pick<
  Strings,
  'watch' | 'resume' | 'episodeCode' | 'watchEpisode' | 'resumeEpisode'
>

function mainLabel(video: Playable, strings: Wording): string {
  const { ParentIndexNumber: season, IndexNumber: episode } = video
  if (season === undefined || episode === undefined)
    return canResume(video) ? strings.resume : strings.watch
  const code = strings.episodeCode(season, episode)
  return canResume(video)
    ? strings.resumeEpisode(code)
    : strings.watchEpisode(code)
}

export { mainLabel }
