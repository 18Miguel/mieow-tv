import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useFormats, useStrings } from '@/shared/language/language-context.ts'
import { factsAbout } from '@/widgets/titles/facts.ts'
import { TitleHeader, TitleTexts } from '@/widgets/titles/title-header.tsx'
import { LOGO } from '@/widgets/titles/title-logo.tsx'

import { episodeTitle } from './card-text.ts'

const OVERVIEW_LINES = 3

interface Props {
  readonly client: Pick<JellyfinClient, 'logoUrl'>
  readonly video: MediaItem
}

function FocusedTitle({ client, video }: Props) {
  const episode = episodeTitle(video, useStrings())
  const facts = factsAbout(video, useFormats())
  return (
    <TitleHeader
      name={video.SeriesName ?? video.Name}
      logoUrl={client.logoUrl(video, LOGO.height)}
      facts={episode === null ? facts : [episode, ...facts]}
    >
      <TitleTexts title={video} overviewLines={OVERVIEW_LINES} />
    </TitleHeader>
  )
}

export { FocusedTitle }
