import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

import { type Offer, offerToShow } from './offer.ts'
import { useEpisodeAfter } from './use-episode-after.ts'
import { useNextEpisode } from './use-next-episode.ts'
import { useSegments } from './use-segments.ts'
import { type SimilarAtEnd, useSimilarAtEnd } from './use-similar-at-end.ts'
import { useSkip } from './use-skip.ts'

interface Options {
  readonly client: Pick<
    JellyfinClient,
    'seasons' | 'episodes' | 'mediaSegments'
  >
  readonly item: MediaItem
  readonly sourceId: string | undefined
  readonly similar: readonly Pick<MediaItem, 'Id'>[]
  readonly playsNext: boolean
  readonly seconds: number
  readonly duration: number | null
  readonly playing: boolean
  readonly hasEnded: boolean
  readonly controlsShown: boolean
  readonly onHideControls: () => void
  readonly onSeek: (seconds: number) => void
  readonly onPlayNext: (episode: MediaItem) => void
  readonly onClose: () => void
}

interface PlayerOffers {
  readonly offer: Offer | null
  readonly similarAtEnd: Pick<SimilarAtEnd, 'isShown' | 'startsAt'>
  readonly forgetSkipped: () => void
}

function useOffers({
  client,
  item,
  sourceId,
  similar,
  playsNext,
  seconds,
  duration,
  playing,
  hasEnded,
  controlsShown,
  onHideControls,
  onSeek,
  onPlayNext,
  onClose
}: Options): PlayerOffers {
  const segments = useSegments(client, sourceId)
  const next = useEpisodeAfter(client, item)
  const hasNext = next !== null
  const { skip, forgetSkipped } = useSkip({
    item,
    hasNext,
    segments,
    seconds,
    duration,
    controlsShown,
    onSeek
  })
  const similarAtEnd = useSimilarAtEnd({
    item,
    similar,
    hasEnded,
    controlsShown,
    onHideControls,
    onClose
  })
  const nextEpisode = useNextEpisode({
    hasNext,
    playsNext,
    segments,
    seconds,
    duration,
    playing,
    hasEnded,
    controlsShown,
    onHideControls,
    onPlayNext: () => {
      if (next) onPlayNext(next)
    },
    onEnd: similarAtEnd.settleEnd
  })

  return {
    offer: offerToShow({
      skip,
      nextEpisode,
      showsSimilar: similarAtEnd.isShown
    }),
    similarAtEnd,
    forgetSkipped
  }
}

export { useOffers }
