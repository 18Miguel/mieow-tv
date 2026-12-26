import { progressOf } from '@/shared/jellyfin/progress.ts'
import { isEpisode } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { Formats } from '@/shared/language/formats.ts'
import type { Strings } from '@/shared/language/strings.ts'
import { episodeCode } from '@/widgets/titles/episode-code.ts'

interface Wording {
  readonly strings: Pick<Strings, 'episodeCode' | 'timeLeft'>
  readonly formats: Pick<Formats, 'duration'>
}

interface CardText {
  readonly name: string
  readonly caption: string
}

function cardText(video: MediaItem, { strings, formats }: Wording): CardText {
  const { Name, SeriesName, ProductionYear } = video
  const episode = episodeTitle(video, strings)
  if (episode !== null) return { name: SeriesName ?? Name, caption: episode }
  const progress = progressOf(video)
  return {
    name: Name,
    caption: progress
      ? strings.timeLeft(formats.duration(progress.secondsLeft))
      : String(ProductionYear ?? '')
  }
}

function episodeTitle(
  video: MediaItem,
  strings: Pick<Strings, 'episodeCode'>
): string | null {
  if (!isEpisode(video)) return null
  return [episodeCode(video, strings), video.Name].filter(Boolean).join(' · ')
}

export { cardText, episodeTitle }
