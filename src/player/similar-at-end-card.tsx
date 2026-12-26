import { rowOf } from '@/focus/row-of.ts'
import { useFocus } from '@/focus/use-focus.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { Card } from './card.tsx'
import { SIMILAR } from './controls-layout.ts'
import { SimilarCard } from './similar-card.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'landscapeUrl'>
  readonly titles: readonly MediaItem[]
  readonly startsAt: string | undefined
  readonly onChoose: (title: MediaItem) => void
}

function SimilarAtEndCard({ client, titles, startsAt, onChoose }: Props) {
  const { focused } = useFocus({
    group: rowOf(SIMILAR, titles, startsAt),
    onSelect: ({ index }) => onChoose(titles[index]!)
  })
  return (
    <Card place="shown" hasNext={false}>
      <SimilarCard
        client={client}
        titles={titles}
        focusedIndex={focused?.index ?? null}
      />
    </Card>
  )
}

export { SimilarAtEndCard }
