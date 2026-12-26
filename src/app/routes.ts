import { placesAtEpisode } from '@/screens/details/details-rows.ts'
import { opensDetails } from '@/screens/discover/opens-details.ts'
import type { Places } from '@/shared/focus/moves.ts'
import type { CastPerson } from '@/shared/jellyfin/cast.ts'
import type { UsedTracks } from '@/shared/jellyfin/kept-tracks.ts'
import { isSeries, seriesOf } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import type { MainScreen } from '@/widgets/main/main-screens.ts'

type Screen =
  | { readonly kind: 'main'; readonly name: MainScreen }
  | { readonly kind: 'film'; readonly title: MediaItem }
  | { readonly kind: 'series'; readonly title: MediaItem }
  | { readonly kind: 'discover-search' }
  | { readonly kind: 'request'; readonly title: SeerrTitle }
  | { readonly kind: 'person'; readonly person: CastPerson }
  | {
      readonly kind: 'player'
      readonly item: MediaItem
      readonly tracksToKeep?: UsedTracks
    }

interface Opening {
  readonly screen: Screen
  readonly places: Places | undefined
}

function detailsOf(title: MediaItem): Screen {
  return { kind: isSeries(title) ? 'series' : 'film', title }
}

function videoOpens(video: MediaItem): Opening {
  const series = seriesOf(video)
  return series
    ? { screen: detailsOf(series), places: placesAtEpisode(video) }
    : { screen: detailsOf(video), places: undefined }
}

function seerrTitleOpens(
  title: SeerrTitle,
  permissions: number | null
): Screen {
  const owned = permissions === null ? null : opensDetails(title, permissions)
  return owned ? detailsOf(owned) : { kind: 'request', title }
}

function similarTitleOpens(chosen: MediaItem): Screen {
  return isSeries(chosen) ? detailsOf(chosen) : { kind: 'player', item: chosen }
}

export {
  similarTitleOpens,
  detailsOf,
  seerrTitleOpens,
  videoOpens,
  type Screen
}
