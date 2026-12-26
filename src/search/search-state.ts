import type { Found } from './start-search.ts'

interface SearchState {
  readonly text: string
  readonly found: Found | null
}

const NOTHING_SEARCHED: SearchState = { text: '', found: null }

function termOf({ text }: Pick<SearchState, 'text'>): string {
  return text.trim()
}

function withText({ found }: SearchState, text: string): SearchState {
  return { text, found: termOf({ text }) === '' ? null : found }
}

function withFound(state: SearchState, found: Found): SearchState {
  return found.term === termOf(state) ? { ...state, found } : state
}

function withOpenedResults(state: SearchState): SearchState {
  const { found } = state
  if (!found || found.term === termOf(state)) return state
  return { text: found.term, found }
}

function withFailure(state: SearchState, term: string): SearchState {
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
