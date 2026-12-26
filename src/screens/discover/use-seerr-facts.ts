import { ticksFromMinutes } from '@/shared/jellyfin/time.ts'
import { useFormats, useStrings } from '@/shared/language/language-context.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import { factsAbout } from '@/widgets/titles/facts.ts'

function useSeerrFacts(
  { status, year, rating }: Pick<SeerrTitle, 'status' | 'year' | 'rating'>,
  minutes: number | null = null
): readonly string[] {
  const { requestStatuses } = useStrings()
  const facts = factsAbout(
    {
      ...(year !== null && { ProductionYear: year }),
      ...(rating !== null && { CommunityRating: rating }),
      ...(minutes !== null && { RunTimeTicks: ticksFromMinutes(minutes) })
    },
    useFormats()
  )
  return status === null ? facts : [requestStatuses[status], ...facts]
}

export { useSeerrFacts }
