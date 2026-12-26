import type { FocusGroup, Focused } from '@/shared/focus/moves.ts'
import { rowOf } from '@/shared/focus/row-of.ts'
import type { SeerrClient } from '@/shared/seerr/client.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'

const DISCOVER_ROWS = [
  'trending',
  'your-requests',
  'popular-films',
  'popular-series',
  'upcoming-films',
  'upcoming-series'
] as const

const ROWS = 'discover-rows'
const TOOLS = 'discover-tools'
const SEARCH_BUTTON = 'search'

type DiscoverRow = (typeof DISCOVER_ROWS)[number]

type DiscoverTitles = Readonly<Record<DiscoverRow, readonly SeerrTitle[]>>

type DiscoverReader = Pick<
  SeerrClient,
  | 'trending'
  | 'ownRequests'
  | 'popularFilms'
  | 'popularSeries'
  | 'upcomingFilms'
  | 'upcomingSeries'
>

interface LoadedRows {
  readonly titles: Partial<DiscoverTitles>
  readonly errors: readonly unknown[]
}

const NO_TITLES: DiscoverTitles = {
  trending: [],
  'your-requests': [],
  'popular-films': [],
  'popular-series': [],
  'upcoming-films': [],
  'upcoming-series': []
}

async function loadDiscoverRows(seerr: DiscoverReader): Promise<LoadedRows> {
  const loading: Readonly<Record<DiscoverRow, Promise<readonly SeerrTitle[]>>> =
    {
      trending: seerr.trending(),
      'your-requests': seerr.ownRequests(),
      'popular-films': seerr.popularFilms(),
      'popular-series': seerr.popularSeries(),
      'upcoming-films': seerr.upcomingFilms(),
      'upcoming-series': seerr.upcomingSeries()
    }
  const answers = await Promise.allSettled(
    DISCOVER_ROWS.map(async (row) => [row, await loading[row]] as const)
  )
  return {
    titles: Object.fromEntries(
      answers.flatMap((answer) =>
        answer.status === 'fulfilled' ? [answer.value] : []
      )
    ),
    errors: answers.flatMap((answer) =>
      answer.status === 'rejected' ? [answer.reason] : []
    )
  }
}

function shownRows(titles: DiscoverTitles): readonly DiscoverRow[] {
  return DISCOVER_ROWS.filter((row) => titles[row].length > 0)
}

function discoverRowsGroup(titles: DiscoverTitles): FocusGroup {
  return {
    kind: 'column',
    name: ROWS,
    children: DISCOVER_ROWS.map((row) => rowOf(row, titles[row]))
  }
}

function discoverGroup(titles: DiscoverTitles): FocusGroup {
  return {
    kind: 'column',
    name: 'discover-content',
    startsAt: ROWS,
    children: [
      { kind: 'row', name: TOOLS, children: [SEARCH_BUTTON] },
      discoverRowsGroup(titles)
    ]
  }
}

function titleAt(
  titles: DiscoverTitles,
  focused: Pick<Focused, 'group' | 'index'> | null
): SeerrTitle | null {
  const row = DISCOVER_ROWS.find((name) => name === focused?.group)
  if (!row || !focused) return null
  return titles[row][focused.index] ?? null
}

export {
  NO_TITLES,
  SEARCH_BUTTON,
  TOOLS,
  discoverGroup,
  discoverRowsGroup,
  loadDiscoverRows,
  shownRows,
  titleAt,
  type DiscoverReader,
  type DiscoverRow,
  type DiscoverTitles
}
