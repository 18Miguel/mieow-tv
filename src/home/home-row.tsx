import { memo } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { isEpisode } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { CaptionedCard } from '@/titles/captioned-card.tsx'
import { CARD_PICTURE, CARD_STEP } from '@/titles/card-size.ts'
import { HeadedRow } from '@/titles/headed-row.tsx'
import { ScrollingRow } from '@/ui/scrolling-row.tsx'

import { cardText } from './card-text.ts'
import type { HomeCard } from './home-rows.ts'

type Pictures = Pick<JellyfinClient, 'posterUrl' | 'landscapeUrl'>

interface Props {
  readonly client: Pictures
  readonly heading: string
  readonly cards: readonly HomeCard[]
  readonly current: string | null
  readonly focused: string | null
}

const HomeRowOfCards = memo(function HomeRowOfCards({
  client,
  heading,
  cards,
  current,
  focused
}: Props) {
  const wording = { strings: useStrings(), formats: useFormats() }
  return (
    <HeadedRow heading={heading} focused={focused !== null}>
      <ScrollingRow
        items={cards}
        step={CARD_STEP}
        current={current}
        keyOf={({ key }) => key}
        renderItem={({ key, video }) => (
          <CaptionedCard
            video={video}
            uri={pictureOf(client, video)}
            {...cardText(video, wording)}
            focused={key === focused}
          />
        )}
      />
    </HeadedRow>
  )
})

function pictureOf(client: Pictures, video: MediaItem): string | null {
  const { height } = CARD_PICTURE
  const still = isEpisode(video) ? client.posterUrl(video, height) : null
  return still ?? client.landscapeUrl(video, height)
}

export { HomeRowOfCards }
