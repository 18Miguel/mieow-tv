import { isMissing } from '@/jellyfin/series.ts'
import { dayFrom, secondsFromTicks } from '@/jellyfin/time.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import type { Formats } from '@/language/formats.ts'
import type { Strings } from '@/language/strings.ts'

interface Wording {
  readonly strings: Pick<Strings, 'airsOn' | 'notInLibrary'>
  readonly formats: Pick<Formats, 'date' | 'duration'>
}

function episodeCaption(
  episode: Pick<MediaItem, 'LocationType' | 'PremiereDate' | 'RunTimeTicks'>,
  wording: Wording,
  now: Date
): string {
  if (isMissing(episode)) return missingReason(episode, wording, now)
  const length = secondsFromTicks(episode.RunTimeTicks)
  return length === null ? '' : wording.formats.duration(length)
}

function missingReason(
  { PremiereDate }: Pick<MediaItem, 'PremiereDate'>,
  { strings, formats }: Wording,
  now: Date
): string {
  const airs = dayFrom(PremiereDate)
  return airs !== null && airs > now
    ? strings.airsOn(formats.date(airs))
    : strings.notInLibrary
}

export { episodeCaption }
