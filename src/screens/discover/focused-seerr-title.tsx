import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import { TitleHeader, TitleTexts } from '@/widgets/titles/title-header.tsx'

import { useSeerrFacts } from './use-seerr-facts.ts'

const NAME_LINES = 2
const OVERVIEW_LINES = 3

function FocusedSeerrTitle({ title }: { readonly title: SeerrTitle }) {
  return (
    <TitleHeader
      name={title.name}
      logoUrl={null}
      nameLines={NAME_LINES}
      facts={useSeerrFacts(title)}
    >
      <TitleTexts
        title={{ ...(title.overview !== null && { Overview: title.overview }) }}
        overviewLines={OVERVIEW_LINES}
      />
    </TitleHeader>
  )
}

export { FocusedSeerrTitle }
