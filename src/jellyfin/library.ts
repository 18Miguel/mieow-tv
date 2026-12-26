import type { JellyfinClient } from './client.ts'
import type { MediaItem } from './types.ts'

const HELD_TYPES: Readonly<Record<string, Library['holds']>> = {
  movies: 'Movie',
  tvshows: 'Series'
}

interface Library {
  readonly id: string
  readonly name: string
  readonly holds: 'Movie' | 'Series'
}

async function librariesOf(
  client: Pick<JellyfinClient, 'libraries'>
): Promise<readonly Library[]> {
  return (await client.libraries()).flatMap(libraryFrom)
}

function libraryFrom({
  Id,
  Name,
  CollectionType = ''
}: MediaItem): readonly Library[] {
  const holds = HELD_TYPES[CollectionType]
  return holds ? [{ id: Id, name: Name, holds }] : []
}

export { librariesOf, type Library }
