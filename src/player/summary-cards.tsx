import type { FocusGroup } from '@/focus/moves.ts'
import { useFocus } from '@/focus/use-focus.ts'
import { useLayer } from '@/focus/use-layer.ts'
import { usePressHandler } from '@/focus/use-press-handler.ts'
import type { CastMember } from '@/jellyfin/cast.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

import { Card } from './card.tsx'
import { CastCard } from './cast-card.tsx'
import { SUMMARY_LAYER } from './controls-layout.ts'
import { SimilarCard } from './similar-card.tsx'
import type { Place } from './slide.tsx'
import { SummaryCard } from './summary-card.tsx'

const PLAY_FROM_BEGINNING = 'play-from-beginning'
const CAST = 'cast'
const SIMILAR = 'similar'

interface Props {
  readonly client: Pick<JellyfinClient, 'landscapeUrl' | 'backdropUrl'>
  readonly item: MediaItem
  readonly badges: readonly string[]
  readonly cast: readonly CastMember[]
  readonly similar: readonly MediaItem[]
  readonly onPlayFromBeginning: () => void
  readonly onPlay: (item: MediaItem) => void
}

function SummaryCards({
  client,
  item,
  badges,
  cast,
  similar,
  onPlayFromBeginning,
  onPlay
}: Props) {
  const { isOpen, close } = useLayer(SUMMARY_LAYER)
  const cards = [
    PLAY_FROM_BEGINNING,
    ...(cast.length > 0 ? [CAST] : []),
    ...(similar.length > 0 ? [SIMILAR] : [])
  ]
  const { focused, isFocused } = useFocus({
    group: {
      kind: 'column',
      name: SUMMARY_LAYER,
      children: cards.map((card) =>
        card === SIMILAR ? similarRow(similar) : card
      )
    },
    layer: SUMMARY_LAYER,
    onSelect: ({ group, item: chosen, index }) => {
      if (group === SIMILAR) onPlay(similar[index]!)
      if (chosen === PLAY_FROM_BEGINNING) onPlayFromBeginning()
    }
  })
  const isOnSimilar = isOpen && focused?.group === SIMILAR
  const openCard = isOnSimilar ? SIMILAR : focused?.item
  const openAt = isOpen ? cards.findIndex((card) => card === openCard) : -1

  usePressHandler((key) => {
    if (key === 'up' && openAt === 0) close()
  })

  const cardProps = (name: string) => {
    const at = cards.indexOf(name)
    return { place: placeOf(at, openAt), hasNext: at < cards.length - 1 }
  }

  return (
    <>
      <Card {...cardProps(PLAY_FROM_BEGINNING)}>
        <SummaryCard
          client={client}
          item={item}
          badges={badges}
          isButtonFocused={isFocused(SUMMARY_LAYER, PLAY_FROM_BEGINNING)}
        />
      </Card>
      {cast.length > 0 && (
        <Card {...cardProps(CAST)}>
          <CastCard cast={cast} />
        </Card>
      )}
      {similar.length > 0 && (
        <Card {...cardProps(SIMILAR)}>
          <SimilarCard
            client={client}
            titles={similar}
            focusedIndex={isOnSimilar ? focused.index : null}
          />
        </Card>
      )}
    </>
  )
}

function similarRow(titles: readonly MediaItem[]): FocusGroup {
  return { kind: 'row', name: SIMILAR, children: titles.map(({ Id }) => Id) }
}

function placeOf(at: number, openAt: number): Place {
  if (at === openAt) return 'shown'
  return at < openAt ? 'above' : 'below'
}

export { SummaryCards }
