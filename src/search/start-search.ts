const TYPING_PAUSE_MS = 400

interface FoundTitles<Title> {
  readonly films: readonly Title[]
  readonly series: readonly Title[]
}

interface Found<Title> extends FoundTitles<Title> {
  readonly term: string
}

type FindTitles<Title> = (term: string) => Promise<FoundTitles<Title>>

interface Options<Title> {
  readonly find: FindTitles<Title>
  readonly term: string
  readonly onFound: (found: Found<Title>) => void
  readonly onError: (error: unknown) => void
}

function startSearch<Title>({
  find,
  term,
  onFound,
  onError
}: Options<Title>): () => void {
  let wanted = true
  const timer = setTimeout(() => {
    find(term).then(
      ({ films, series }) => {
        if (wanted) onFound({ term, films, series })
      },
      (error: unknown) => {
        if (wanted) onError(error)
      }
    )
  }, TYPING_PAUSE_MS)
  return () => {
    wanted = false
    clearTimeout(timer)
  }
}

export { startSearch, type FindTitles, type Found }
