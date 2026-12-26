import type { Found } from './start-search.ts'

interface SearchState<Title> {
  readonly text: string
  readonly found: Found<Title> | null
}

const NOTHING_SEARCHED: SearchState<never> = { text: '', found: null }

function termOf({ text }: Pick<SearchState<unknown>, 'text'>): string {
  return text.trim()
}

function withText<Title>(
  { found }: SearchState<Title>,
  text: string
): SearchState<Title> {
  return { text, found: termOf({ text }) === '' ? null : found }
}

function withFound<Title>(
  state: SearchState<Title>,
  found: Found<Title>
): SearchState<Title> {
  return found.term === termOf(state) ? { ...state, found } : state
}

function withOpenedResults<Title>(
  state: SearchState<Title>
): SearchState<Title> {
  const { found } = state
  if (!found || found.term === termOf(state)) return state
  return { text: found.term, found }
}

function withFailure<Title>(
  state: SearchState<Title>,
  term: string
): SearchState<Title> {
  return state.found?.term === term ? state : { ...state, found: null }
}

export {
  NOTHING_SEARCHED,
  termOf,
  withFailure,
  withFound,
  withOpenedResults,
  withText,
  type SearchState
}
