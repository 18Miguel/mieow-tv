import { isMissing } from '@/shared/jellyfin/series.ts'
import { dayFrom, secondsFromTicks } from '@/shared/jellyfin/time.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { Formats } from '@/shared/language/formats.ts'
import type { Strings } from '@/shared/language/strings.ts'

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
