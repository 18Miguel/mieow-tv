import { useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { isMissing } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useFormats, useStrings } from '@/shared/language/language-context.ts'
import { ScrollingRow } from '@/shared/ui/scrolling-row.tsx'
import { CaptionedCard } from '@/widgets/titles/captioned-card.tsx'
import { CARD_PICTURE, CARD_STEP } from '@/widgets/titles/card-size.ts'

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
