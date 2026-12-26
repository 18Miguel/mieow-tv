import { useStrings } from '@/shared/language/language-context.ts'
import type { SeerrSeason } from '@/shared/seerr/seerr-details.ts'
import { OptionMenu } from '@/shared/ui/option-menu.tsx'

import {
  SEND,
  chooseSeason,
  seasonOptions,
  tickedSeasons
} from './season-choice.ts'

const SEASON_MENU = 'request-seasons'

interface Props {
  readonly seasons: readonly SeerrSeason[]
  readonly chosen: readonly number[]
  readonly onChange: (chosen: readonly number[]) => void
  readonly onSend: () => void
}

function SeasonMenu({ seasons, chosen, onChange, onSend }: Props) {
  return (
    <OptionMenu
      layer={SEASON_MENU}
      look="blurred"
      options={seasonOptions(seasons, chosen, useStrings())}
      ticked={tickedSeasons(seasons, chosen)}
      onChoose={(key) => {
        if (key !== SEND) onChange(chooseSeason(chosen, key, seasons))
        else if (chosen.length > 0) onSend()
      }}
    />
  )
}

export { SEASON_MENU, SeasonMenu }
