import { memo } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { ScrollingRow } from '@/ui/scrolling-row.tsx'

import { CaptionedCard } from './captioned-card.tsx'
import { CARD_PICTURE, CARD_STEP } from './card-size.ts'
import { HeadedRow } from './headed-row.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'landscapeUrl'>
  readonly titles: readonly MediaItem[]
  readonly current: string | null
  readonly focused: string | null
}

const SimilarRow = memo(function SimilarRow({
  client,
  titles,
  current,
  focused
}: Props) {
  const strings = useStrings()
  return (
    <HeadedRow heading={strings.similarTitles} focused={focused !== null}>
      <ScrollingRow
        items={titles}
        step={CARD_STEP}
        current={current}
        keyOf={({ Id }) => Id}
        renderItem={(title) => (
          <CaptionedCard
            video={title}
            uri={client.landscapeUrl(title, CARD_PICTURE.height)}
            name={title.Name}
            caption={String(title.ProductionYear ?? '')}
            focused={title.Id === focused}
          />
        )}
      />
    </HeadedRow>
  )
})

export { SimilarRow }
