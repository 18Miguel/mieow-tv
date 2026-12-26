import { useState } from 'react'

import { startingAt } from '@/shared/focus/moves.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'
import type { SeerrSeason } from '@/shared/seerr/seerr-details.ts'

import { ALL_SEASONS, freeSeasons } from './season-choice.ts'
import { SEASON_MENU } from './season-menu.tsx'

function useSeasonChoice(seasons: readonly SeerrSeason[]) {
  const [picked, setPicked] = useState<readonly number[]>([])
  const menu = useLayer(SEASON_MENU)
  const free = freeSeasons(seasons)
  const chosen = free.filter((number) => picked.includes(number))

  const ask = () => {
    if (free.length > 1) {
      menu.open(startingAt(SEASON_MENU, ALL_SEASONS))
      return
    }
    setPicked(free)
    menu.open()
  }

  return {
    isOpen: menu.isOpen,
    chosen,
    choose: setPicked,
    clear: () => setPicked([]),
    ask,
    close: menu.close
  }
}

export { useSeasonChoice }
