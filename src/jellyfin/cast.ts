import type { JellyfinClient } from './client.ts'
import type { MediaItem } from './types.ts'

const ACTING: readonly (string | undefined)[] = ['Actor', 'GuestStar']

interface CastMember {
  readonly id: string
  readonly name: string
  readonly role: string | null
  readonly pictureUrl: string | null
}

interface Options {
  readonly limit: number
  readonly pictureHeight: number
}

function castOf(
  client: Pick<JellyfinClient, 'portraitUrl'>,
  { People = [] }: Pick<MediaItem, 'People'>,
  { limit, pictureHeight }: Options
): readonly CastMember[] {
  return People.filter(({ Type }) => ACTING.includes(Type))
    .slice(0, limit)
    .map((person) => ({
      id: person.Id,
      name: person.Name,
      role: person.Role || null,
      pictureUrl: client.portraitUrl(person, pictureHeight)
    }))
}

type CastPerson = Pick<CastMember, 'id' | 'name'>

export { castOf, type CastMember, type CastPerson }
