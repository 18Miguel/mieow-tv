import { useState } from 'react'

import { type Focused, startingAt } from '@/shared/focus/moves.ts'
import { useBackHandler } from '@/shared/focus/use-back-handler.ts'
import { useFocus } from '@/shared/focus/use-focus.ts'
import { onNavBar } from '@/widgets/main/main-screens.ts'
import {
  SEARCH_CONTENT,
  SEARCH_FIELD,
  type Titled,
  searchGroup
} from '@/widgets/search-parts/search-group.ts'
import type { Found } from '@/widgets/search-parts/start-search.ts'

interface Options {
  readonly found: Found<Titled> | null
  readonly onSelect: (focused: Focused) => void
  readonly onPlay: (focused: Focused) => void
  readonly onLeaving: () => void
  readonly onLeft: () => void
}

function useSearchFocus({
  found,
  onSelect,
  onPlay,
  onLeaving,
  onLeft
}: Options) {
  const [isLeaving, setIsLeaving] = useState(false)
  const focus = useFocus({
    group: searchGroup(found),
    onSelect: (focused) => {
      if (!isLeaving) onSelect(focused)
    },
    onPlay
  })
  const { goTo, isFocused } = focus

  const leave = () => {
    setIsLeaving(true)
    onLeaving()
  }

  const finishLeaving = () => {
    goTo(onNavBar('search'))
    onLeft()
  }

  useBackHandler(() => {
    if (isLeaving) return true
    if (isFocused(SEARCH_CONTENT, SEARCH_FIELD)) leave()
    else goTo(startingAt(SEARCH_CONTENT, SEARCH_FIELD))
    return true
  })

  return { ...focus, isLeaving, leave, finishLeaving }
}

export { useSearchFocus }
