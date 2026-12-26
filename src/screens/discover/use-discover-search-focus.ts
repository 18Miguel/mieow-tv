import { type Focused, startingAt } from '@/shared/focus/moves.ts'
import { useBackHandler } from '@/shared/focus/use-back-handler.ts'
import { useFocus } from '@/shared/focus/use-focus.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import {
  SEARCH_CONTENT,
  SEARCH_FIELD,
  searchGroup
} from '@/widgets/search-parts/search-group.ts'
import type { Found } from '@/widgets/search-parts/start-search.ts'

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
