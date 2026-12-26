import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'

const TYPING_PAUSE_MS = 400

interface Found {
  readonly term: string
  readonly films: readonly MediaItem[]
  readonly series: readonly MediaItem[]
}

type SearchReader = Pick<JellyfinClient, 'titlesMatching'>

interface Options {
  readonly client: SearchReader
  readonly term: string
  readonly onFound: (found: Found) => void
  readonly onError: (error: unknown) => void
}

function startSearch({ client, term, onFound, onError }: Options): () => void {
  let wanted = true
  const timer = setTimeout(() => {
    findTitles(client, term).then(
      (found) => {
        if (wanted) onFound(found)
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

async function findTitles(client: SearchReader, term: string): Promise<Found> {
  const [films, series] = await Promise.all([
    client.titlesMatching(term, 'Movie'),
    client.titlesMatching(term, 'Series')
  ])
  return { term, films, series }
}

export { startSearch, type Found, type SearchReader }
