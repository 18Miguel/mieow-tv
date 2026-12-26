import { canResume } from '@/jellyfin/progress.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import type { Strings } from '@/language/strings.ts'
import { episodeCode } from '@/titles/episode-code.ts'

type Playable = Pick<
  MediaItem,
  'ParentIndexNumber' | 'IndexNumber' | 'UserData'
>

type Wording = Pick<
  Strings,
  'watch' | 'resume' | 'episodeCode' | 'watchEpisode' | 'resumeEpisode'
>

function mainLabel(video: Playable, strings: Wording): string {
  const code = episodeCode(video, strings)
  if (code === null) return canResume(video) ? strings.resume : strings.watch
  return canResume(video)
    ? strings.resumeEpisode(code)
    : strings.watchEpisode(code)
}

export { mainLabel }
