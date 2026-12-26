import { type Focused, startingAt } from '@/focus/moves.ts'
import { useBackHandler } from '@/focus/use-back-handler.ts'
import { useFocus } from '@/focus/use-focus.ts'
import {
  SEARCH_CONTENT,
  SEARCH_FIELD,
  searchGroup
} from '@/search-parts/search-group.ts'
import type { Found } from '@/search-parts/start-search.ts'
import type { SeerrTitle } from '@/seerr/seerr-title.ts'

interface Options {
  readonly found: Found<SeerrTitle> | null
  readonly onSelect: (focused: Focused) => void
  readonly onPlay: (focused: Focused) => void
}

function useDiscoverSearchFocus({ found, onSelect, onPlay }: Options) {
  const focus = useFocus({ group: searchGroup(found), onSelect, onPlay })
  const { goTo, isFocused } = focus

  useBackHandler(() => {
    if (isFocused(SEARCH_CONTENT, SEARCH_FIELD)) return false
    goTo(startingAt(SEARCH_CONTENT, SEARCH_FIELD))
    return true
  })

  return focus
}

export { useDiscoverSearchFocus }
