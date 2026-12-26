import { memo } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { ScrollingRow } from '@/shared/ui/scrolling-row.tsx'

import { CaptionedCard } from './captioned-card.tsx'
import { CARD_PICTURE, CARD_STEP } from './card-size.ts'
import { HeadedRow } from './headed-row.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'landscapeUrl'>
  readonly heading: string
  readonly titles: readonly MediaItem[]
  readonly current: string | null
  readonly focused: string | null
}

const TitleRow = memo(function TitleRow({
  client,
  heading,
  titles,
  current,
  focused
}: Props) {
  return (
    <HeadedRow heading={heading} focused={focused !== null}>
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

export { TitleRow }
