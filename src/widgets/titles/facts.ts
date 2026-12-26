import { secondsFromTicks } from '@/shared/jellyfin/time.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { Formats } from '@/shared/language/formats.ts'

type Known = Pick<
  MediaItem,
  'ProductionYear' | 'CommunityRating' | 'RunTimeTicks' | 'OfficialRating'
>

function factsAbout(
  { ProductionYear, CommunityRating, RunTimeTicks, OfficialRating }: Known,
  formats: Pick<Formats, 'rating' | 'duration'>
): readonly string[] {
  const length = secondsFromTicks(RunTimeTicks)
  return [
    ProductionYear && String(ProductionYear),
    CommunityRating && `★ ${formats.rating(CommunityRating)}`,
    length && formats.duration(length),
    OfficialRating
  ].filter(isKnown)
}

function isKnown(fact: string | 0 | null | undefined): fact is string {
  return Boolean(fact)
}

export { factsAbout }
