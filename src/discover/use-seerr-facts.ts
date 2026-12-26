import { useFormats, useStrings } from '@/language/language-context.ts'
import type { SeerrTitle } from '@/seerr/seerr-title.ts'
import { factsAbout } from '@/titles/facts.ts'

function useSeerrFacts({
  status,
  year,
  rating
}: Pick<SeerrTitle, 'status' | 'year' | 'rating'>): readonly string[] {
  const { requestStatuses } = useStrings()
  const facts = factsAbout(
    {
      ...(year !== null && { ProductionYear: year }),
      ...(rating !== null && { CommunityRating: rating })
    },
    useFormats()
  )
  return status === null ? facts : [requestStatuses[status], ...facts]
}

export { useSeerrFacts }
