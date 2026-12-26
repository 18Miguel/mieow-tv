import type { Strings } from '@/shared/language/strings.ts'
import type { SeerrSeason } from '@/shared/seerr/seerr-details.ts'
import type { Option } from '@/shared/ui/option.ts'

const SEND = 'send'
const ALL_SEASONS = 'all'

type Wording = Pick<
  Strings,
  'allSeasons' | 'chooseSeasons' | 'requestSeasons' | 'requestStatuses'
>

function freeSeasons(seasons: readonly SeerrSeason[]): readonly number[] {
  return seasons
    .filter(({ status }) => status === null)
    .map(({ number }) => number)
}

function chooseSeason(
  chosen: readonly number[],
  key: string,
  seasons: readonly SeerrSeason[]
): readonly number[] {
  const free = freeSeasons(seasons)
  if (key === ALL_SEASONS) return chosen.length === free.length ? [] : free
  return free.filter(
    (number) => chosen.includes(number) !== (String(number) === key)
  )
}

function seasonOptions(
  seasons: readonly SeerrSeason[],
  chosen: readonly number[],
  strings: Wording
): readonly Option[] {
  const isNoneChosen = chosen.length === 0
  return [
    {
      key: SEND,
      label: isNoneChosen
        ? strings.chooseSeasons
        : strings.requestSeasons(chosen.length),
      isOff: isNoneChosen
    },
    ...(freeSeasons(seasons).length > 1
      ? [{ key: ALL_SEASONS, label: strings.allSeasons }]
      : []),
    ...seasons.map(({ number, name, status }) => ({
      key: String(number),
      label:
        status === null ? name : `${name} · ${strings.requestStatuses[status]}`,
      isOff: status !== null
    }))
  ]
}

function tickedSeasons(
  seasons: readonly SeerrSeason[],
  chosen: readonly number[]
): readonly string[] {
  const isAll = chosen.length === freeSeasons(seasons).length
  return [...chosen.map(String), ...(isAll ? [ALL_SEASONS] : [])]
}

export {
  ALL_SEASONS,
  SEND,
  chooseSeason,
  freeSeasons,
  seasonOptions,
  tickedSeasons
}
