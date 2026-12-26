import { useBriefly } from './use-briefly.ts'

const SHOWN_MS = 6000

function useProblem() {
  return useBriefly<string>(SHOWN_MS)
}

export { useProblem }
