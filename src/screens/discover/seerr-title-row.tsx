import { memo } from 'react'

import { useStrings } from '@/shared/language/language-context.ts'
import type { SeerrClient } from '@/shared/seerr/client.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import { ScrollingRow } from '@/shared/ui/scrolling-row.tsx'
import { CaptionedCard } from '@/widgets/titles/captioned-card.tsx'
import { CARD_STEP } from '@/widgets/titles/card-size.ts'
import { HeadedRow } from '@/widgets/titles/headed-row.tsx'

interface Props {
  readonly seerr: Pick<SeerrClient, 'pictureUrl'>
  readonly heading: string
  readonly titles: readonly SeerrTitle[]
  readonly current: string | null
  readonly focused: string | null
}

const SeerrTitleRow = memo(function SeerrTitleRow({
  seerr,
  heading,
  titles,
  current,
  focused
}: Props) {
  const { requestStatuses } = useStrings()
  return (
    <HeadedRow heading={heading} focused={focused !== null}>
      <ScrollingRow
        items={titles}
        step={CARD_STEP}
        current={current}
        keyOf={({ Id }) => Id}
        renderItem={({ Id, name, year, status, backdropPath }) => (
          <CaptionedCard
            video={{ Name: name }}
            uri={seerr.pictureUrl(backdropPath, 'w300')}
            name={name}
            caption={String(year ?? '')}
            mark={status && requestStatuses[status]}
            focused={Id === focused}
          />
        )}
      />
    </HeadedRow>
  )
})

export { SeerrTitleRow }
