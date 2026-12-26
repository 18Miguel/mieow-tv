import { memo } from 'react'

import { useStrings } from '@/language/language-context.ts'
import type { SeerrClient } from '@/seerr/client.ts'
import type { SeerrTitle } from '@/seerr/seerr-title.ts'
import { CaptionedCard } from '@/titles/captioned-card.tsx'
import { CARD_STEP } from '@/titles/card-size.ts'
import { HeadedRow } from '@/titles/headed-row.tsx'
import { ScrollingRow } from '@/ui/scrolling-row.tsx'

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
