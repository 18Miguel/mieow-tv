import { useEffect, useMemo } from 'react'

import { FilmDetailsScreen } from '@/screens/details/film-details-screen.tsx'
import { PersonScreen } from '@/screens/details/person-screen.tsx'
import { SeriesDetailsScreen } from '@/screens/details/series-details-screen.tsx'
import { useVersions } from '@/screens/details/use-versions.ts'
import { DiscoverScreen } from '@/screens/discover/discover-screen.tsx'
import { DiscoverSearchScreen } from '@/screens/discover/discover-search-screen.tsx'
import { RequestScreen } from '@/screens/discover/request-screen.tsx'
import { useSeerr } from '@/screens/discover/use-seerr.ts'
import { HomeScreen } from '@/screens/home/home-screen.tsx'
import { LibraryScreen } from '@/screens/library/library-screen.tsx'
import { PlayerScreen } from '@/screens/player/player-screen.tsx'
import { SearchScreen } from '@/screens/search/search-screen.tsx'
import { SettingsScreen } from '@/screens/settings/settings-screen.tsx'
import { FocusProvider } from '@/shared/focus/focus-context.ts'
import { useScreenStack } from '@/shared/focus/use-screen-stack.ts'
import type { CastPerson } from '@/shared/jellyfin/cast.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { rememberSimilar } from '@/shared/jellyfin/similar.ts'
import type { MediaItem, Session } from '@/shared/jellyfin/types.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import type { Settings } from '@/shared/settings/settings.ts'
import { type MainScreen, mainScreens } from '@/widgets/main/main-screens.ts'
import { NOTHING_SEARCHED } from '@/widgets/search-parts/search-state.ts'

import {
  type Screen,
  similarTitleOpens,
  detailsOf,
  seerrTitleOpens,
  videoOpens
} from './routes.ts'
import { useKeptState } from './use-kept-state.ts'

const SIMILAR_SHOWN = 20

interface Props {
  readonly client: JellyfinClient
  readonly account: Pick<Session, 'userName' | 'server'>
  readonly settings: Settings
  readonly onChangeSettings: (settings: Settings) => void
  readonly onHomeLoaded: () => void
  readonly onSignOut: () => void
  readonly onSignedOut: () => void
}

function SignedInScreens({
  client,
  account,
  settings,
  onChangeSettings,
  onHomeLoaded,
  onSignOut,
  onSignedOut
}: Props) {
  const {
    screen,
    depth,
    focusState,
    openScreen,
    replaceScreen,
    switchScreen,
    closeScreen
  } = useScreenStack<Screen>({ kind: 'main', name: 'home' })
  const { versionOf, chooseVersion } = useVersions()
  const {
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
  } = useKeptState()
  useEffect(() => {
    if (homeCards !== null) onHomeLoaded()
  }, [homeCards, onHomeLoaded])
  const access = useSeerr(client)
  const screens = mainScreens(access !== null)
  const similarTo = useMemo(
    () => rememberSimilar(client, SIMILAR_SHOWN),
    [client]
  )
  const play = (item: MediaItem) => openScreen({ kind: 'player', item })
  const openTitle = (title: MediaItem) => openScreen(detailsOf(title))
  const openSeerrTitle = (title: SeerrTitle) =>
    openScreen(seerrTitleOpens(title, access?.permissions ?? null))
  const searchDiscover = () => {
    setDiscoverSearch(NOTHING_SEARCHED)
    openScreen({ kind: 'discover-search' })
  }
  const openVideo = (video: MediaItem) => {
    const { screen: details, places } = videoOpens(video)
    openScreen(details, places)
  }
  const openPerson = (person: CastPerson) =>
    openScreen({ kind: 'person', person })

  const mainScreen = (current: MainScreen) => {
    const navigation = {
      current,
      screens,
      onSwitch: (name: MainScreen) => {
        if (name === 'search') setBeforeSearch(current)
        switchScreen({ kind: 'main', name })
      }
    }
    switch (current) {
      case 'home':
        return (
          <HomeScreen
            client={client}
            navigation={navigation}
            cards={homeCards}
            onCards={setHomeCards}
            onOpen={openVideo}
            onPlay={play}
            onSignedOut={onSignedOut}
          />
        )
      case 'settings':
        return (
          <SettingsScreen
            client={client}
            navigation={navigation}
            account={account}
            settings={settings}
            onChange={onChangeSettings}
            onSignOut={onSignOut}
          />
        )
      case 'library':
        return (
          <LibraryScreen
            client={client}
            navigation={navigation}
            state={libraryState}
            onChange={setLibraryState}
            onOpen={openTitle}
            onPlay={play}
          />
        )
      case 'discover':
        return (
          access && (
            <DiscoverScreen
              client={client}
              seerr={access.seerr}
              navigation={navigation}
              titles={discoverTitles}
              onTitles={setDiscoverTitles}
              onSearch={searchDiscover}
              onOpen={openSeerrTitle}
              onPlay={play}
            />
          )
        )
      case 'search':
        return (
          <SearchScreen
            client={client}
            navBar={{ current: beforeSearch, screens }}
            state={searchState}
            onChange={setSearchState}
            onOpen={openTitle}
            onPlay={play}
            onLeave={() => switchScreen({ kind: 'main', name: beforeSearch })}
          />
        )
    }
  }

  const shown = () => {
    switch (screen.kind) {
      case 'main':
        return mainScreen(screen.name)
      case 'film':
        return (
          <FilmDetailsScreen
            key={`${depth} ${screen.title.Id}`}
            client={client}
            similarTo={similarTo}
            listed={screen.title}
            onOpenTitle={openTitle}
            onOpenPerson={openPerson}
            versionId={versionOf(screen.title.Id)}
            onChooseVersion={(versionId) =>
              chooseVersion(screen.title.Id, versionId)
            }
            onPlay={play}
          />
        )
      case 'series':
        return (
          <SeriesDetailsScreen
            key={`${depth} ${screen.title.Id}`}
            client={client}
            similarTo={similarTo}
            listed={screen.title}
            onOpenTitle={openTitle}
            onOpenPerson={openPerson}
            onPlay={play}
          />
        )
      case 'discover-search':
        return (
          access && (
            <DiscoverSearchScreen
              client={client}
              seerr={access.seerr}
              state={discoverSearch}
              onChange={setDiscoverSearch}
              onOpen={openSeerrTitle}
              onPlay={play}
              onLeave={closeScreen}
            />
          )
        )
      case 'request':
        return (
          access && (
            <RequestScreen
              key={`${depth} ${screen.title.Id}`}
              access={access}
              listed={screen.title}
              onOpenTitle={openTitle}
            />
          )
        )
      case 'person':
        return (
          <PersonScreen
            key={`${depth} ${screen.person.id}`}
            client={client}
            person={screen.person}
            onOpen={openTitle}
            onPlay={play}
          />
        )
      case 'player':
        return (
          <PlayerScreen
            key={`${depth} ${screen.item.Id}`}
            client={client}
            item={screen.item}
            versionId={versionOf(screen.item.Id)}
            onChooseSimilar={(title) => replaceScreen(similarTitleOpens(title))}
            tracksToKeep={screen.tracksToKeep}
            settings={settings}
            onPlayNext={(item, tracksToKeep) =>
              replaceScreen({ kind: 'player', item, tracksToKeep })
            }
            onClose={closeScreen}
          />
        )
    }
  }

  return <FocusProvider value={focusState}>{shown()}</FocusProvider>
}

export { SignedInScreens }
