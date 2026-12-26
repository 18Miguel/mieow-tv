import type { MediaStream } from '../jellyfin/types.ts'
import type { Strings } from '../language/strings.ts'

export const OFF = 'off'

export interface Option {
  readonly key: string
  readonly label: string
}

type NamedTrack = Pick<MediaStream, 'Index' | 'DisplayTitle' | 'Language'>

export function audioOptions(
  tracks: readonly NamedTrack[],
  strings: Pick<Strings, 'track'>
): readonly Option[] {
  return tracks.map(({ Index, DisplayTitle, Language }) => ({
    key: String(Index),
    label: DisplayTitle ?? Language ?? strings.track(Index)
  }))
}

export function subtitleOptions(
  tracks: readonly NamedTrack[],
  strings: Pick<Strings, 'track' | 'off'>
): readonly Option[] {
  return [{ key: OFF, label: strings.off }, ...audioOptions(tracks, strings)]
}
