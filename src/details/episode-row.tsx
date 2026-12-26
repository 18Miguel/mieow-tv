import { useState } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import { isMissing } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { CaptionedCard } from '@/titles/captioned-card.tsx'
import { CARD_PICTURE, CARD_STEP } from '@/titles/card-size.ts'
import { ScrollingRow } from '@/ui/scrolling-row.tsx'

import { episodeCaption } from './episode-caption.ts'

interface Props {
  readonly client: Pick<JellyfinClient, 'posterUrl'>
  readonly episodes: readonly MediaItem[]
  readonly current: string | null
  readonly focused: string | null
}

function EpisodeRow({ client, episodes, current, focused }: Props) {
  const wording = { strings: useStrings(), formats: useFormats() }
  const [now] = useState(() => new Date())
  return (
    <ScrollingRow
      items={episodes}
      step={CARD_STEP}
      current={current}
      keyOf={({ Id }) => Id}
      renderItem={(episode) => (
        <CaptionedCard
          video={episode}
          uri={client.posterUrl(episode, CARD_PICTURE.height)}
          name={[episode.IndexNumber, episode.Name]
            .filter((part) => part !== undefined)
            .join('. ')}
          caption={episodeCaption(episode, wording, now)}
          faded={isMissing(episode)}
          focused={episode.Id === focused}
        />
      )}
    />
  )
}

export { EpisodeRow }
