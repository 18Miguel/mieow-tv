import type { FocusGroup } from '@/shared/focus/moves.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'

const HOME_ROWS = [
  'continue-watching',
  'next-up',
  'latest-films',
  'latest-series'
] as const

type HomeRow = (typeof HOME_ROWS)[number]

interface HomeCard {
  readonly key: string
  readonly video: MediaItem
}

type HomeCards = Readonly<Record<HomeRow, readonly HomeCard[]>>

interface LoadedRows {
  readonly cards: Partial<HomeCards>
  readonly errors: readonly unknown[]
}

type HomeReader = Pick<
  JellyfinClient,
  'continueWatching' | 'nextEpisodes' | 'latestMovies' | 'latestSeries'
>

const NO_CARDS: HomeCards = {
  'continue-watching': [],
  'next-up': [],
  'latest-films': [],
  'latest-series': []
}

async function loadHomeRows(client: HomeReader): Promise<LoadedRows> {
  const loading: Readonly<Record<HomeRow, Promise<readonly MediaItem[]>>> = {
    'continue-watching': client.continueWatching(),
    'next-up': client.nextEpisodes(),
    'latest-films': client.latestMovies(),
    'latest-series': client.latestSeries()
  }
  const answers = await Promise.allSettled(
    HOME_ROWS.map(async (row) => [row, cardsOf(await loading[row])] as const)
  )
  return {
    cards: Object.fromEntries(
      answers.flatMap((answer) =>
        answer.status === 'fulfilled' ? [answer.value] : []
      )
    ),
    errors: answers.flatMap((answer) =>
      answer.status === 'rejected' ? [answer.reason] : []
    )
  }
}

function cardsOf(videos: readonly MediaItem[]): readonly HomeCard[] {
  return videos.map((video) => ({
    key: isOnlyOneOfItsTitle(video, videos) ? titleIdOf(video) : video.Id,
    video
  }))
}

function isOnlyOneOfItsTitle(
  video: MediaItem,
  videos: readonly MediaItem[]
): boolean {
  return videos.every(
    (other) => other === video || titleIdOf(other) !== titleIdOf(video)
  )
}

function titleIdOf({ Id, SeriesId }: MediaItem): string {
  return SeriesId ?? Id
}

function shownRows(titles: HomeCards): readonly HomeRow[] {
  return HOME_ROWS.filter((row) => titles[row].length > 0)
}

function homeRow(row: HomeRow, titles: HomeCards): FocusGroup {
  return { kind: 'row', name: row, children: titles[row].map(({ key }) => key) }
}

function homeGroup(titles: HomeCards): FocusGroup {
  return {
    kind: 'column',
    name: 'home-content',
    children: HOME_ROWS.map((row) => homeRow(row, titles))
  }
}

function videoAt(
  titles: HomeCards,
  focused: { readonly group: string; readonly index: number } | null
): MediaItem | null {
  const row = HOME_ROWS.find((name) => name === focused?.group)
  if (!row || !focused) return null
  return titles[row][focused.index]?.video ?? null
}

export {
  NO_CARDS,
  homeGroup,
  homeRow,
  loadHomeRows,
  shownRows,
  videoAt,
  type HomeCard,
  type HomeReader,
  type HomeRow,
  type HomeCards
}
