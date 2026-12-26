import { useState } from 'react'

import type { DiscoverTitles } from '@/screens/discover/discover-rows.ts'
import type { HomeCards } from '@/screens/home/home-rows.ts'
import { NOTHING_READ } from '@/screens/library/library-state.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import type { MainScreen } from '@/widgets/main/main-screens.ts'
import {
  NOTHING_SEARCHED,
  type SearchState
} from '@/widgets/search-parts/search-state.ts'

function useKeptState() {
  const [homeCards, setHomeCards] = useState<HomeCards | null>(null)
  const [libraryState, setLibraryState] = useState(NOTHING_READ)
  const [discoverTitles, setDiscoverTitles] = useState<DiscoverTitles | null>(
    null
  )
  const [discoverSearch, setDiscoverSearch] =
    useState<SearchState<SeerrTitle>>(NOTHING_SEARCHED)
  const [searchState, setSearchState] =
    useState<SearchState<MediaItem>>(NOTHING_SEARCHED)
  const [beforeSearch, setBeforeSearch] = useState<MainScreen>('home')

  return {
    homeCards,
    setHomeCards,
    libraryState,
    setLibraryState,
    discoverTitles,
    setDiscoverTitles,
    discoverSearch,
    setDiscoverSearch,
    searchState,
    setSearchState,
    beforeSearch,
    setBeforeSearch
  }
}

export { useKeptState }
