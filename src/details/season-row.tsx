import { memo } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Season } from '@/jellyfin/series.ts'
import { HeadedRow } from '@/titles/headed-row.tsx'

import { EpisodeRow } from './episode-row.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'posterUrl'>
  readonly season: Season
  readonly current: string | null
  readonly focused: string | null
}

const SeasonRow = memo(function SeasonRow({
  client,
  season: { season, episodes },
  current,
  focused
}: Props) {
  return (
    <HeadedRow heading={season.Name} focused={focused !== null}>
      <EpisodeRow
        client={client}
        episodes={episodes}
        current={current}
        focused={focused}
      />
    </HeadedRow>
  )
})

export { SeasonRow }
