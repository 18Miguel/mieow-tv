import type { MediaStream } from '@/shared/jellyfin/types.ts'
import type { Strings } from '@/shared/language/strings.ts'
import type { Option } from '@/shared/ui/option.ts'

const OFF = 'off'

type NamedTrack = Pick<MediaStream, 'Index' | 'DisplayTitle' | 'Language'>

function audioOptions(
  tracks: readonly NamedTrack[],
  strings: Pick<Strings, 'track'>
): readonly Option[] {
  return tracks.map(({ Index, DisplayTitle, Language }) => ({
    key: String(Index),
    label: DisplayTitle ?? Language ?? strings.track(Index)
  }))
}

function subtitleOptions(
  tracks: readonly NamedTrack[],
  strings: Pick<Strings, 'track' | 'off'>
): readonly Option[] {
  return [{ key: OFF, label: strings.off }, ...audioOptions(tracks, strings)]
}

export { OFF, audioOptions, subtitleOptions }
