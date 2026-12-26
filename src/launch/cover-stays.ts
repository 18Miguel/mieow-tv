interface Launch {
  readonly areFontsSettled: boolean
  readonly isSignedIn: boolean
  readonly isHomeLoaded: boolean
  readonly shownMs: number
}

const LONGEST_MS = 3000

function coverStays({
  areFontsSettled,
  isSignedIn,
  isHomeLoaded,
  shownMs
}: Launch): boolean {
  if (!areFontsSettled) return true
  return isSignedIn && !isHomeLoaded && shownMs < LONGEST_MS
}

export { LONGEST_MS, coverStays, type Launch }
