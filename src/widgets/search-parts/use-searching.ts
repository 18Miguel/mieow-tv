import { useEffect, useRef } from 'react'
import { Keyboard, type TextInputInstance } from 'react-native'

import type { SeriesReader } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { usePlayTitle } from '@/widgets/titles/use-play-title.ts'

import type { Titled } from './search-group.ts'
import { type SearchState, termOf, withOpenedResults } from './search-state.ts'
import type { FindTitles } from './start-search.ts'
import { type ChangeSearchState, useSearch } from './use-search.ts'

interface Options<Title extends Titled> {
  readonly client: SeriesReader
  readonly find: FindTitles<Title>
  readonly state: SearchState<Title>
  readonly onChange: ChangeSearchState<Title>
  readonly onOpen: (title: Title) => void
  readonly onPlay: (video: MediaItem) => void
}

function useSearching<Title extends Titled>({
  client,
  find,
  state,
  onChange,
  onOpen,
  onPlay
}: Options<Title>) {
  const input = useRef<TextInputInstance>(null)
  const term = termOf(state)
  const { problem, notice } = useSearch(find, term, onChange)
  const { playTitle, problem: playProblem } = usePlayTitle(client, (video) => {
    onChange(withOpenedResults)
    onPlay(video)
  })

  useEffect(() => {
    const closing = Keyboard.addListener('keyboardDidHide', () =>
      input.current?.blur()
    )
    return () => closing.remove()
  }, [])

  const openKeyboard = () => input.current?.focus()

  const open = (title: Title | null) => {
    if (!title) {
      openKeyboard()
      return
    }
    onChange(withOpenedResults)
    onOpen(title)
  }

  return {
    input,
    openKeyboard,
    open,
    playTitle,
    hasTerm: term !== '',
    problem,
    notice: playProblem ?? (state.found ? notice : null)
  }
}

export { useSearching }
