import { type TrackChoice, changeReopensStream } from '@/jellyfin/playback.ts'

type TrackChange = Partial<Pick<TrackChoice, 'audioIndex' | 'subtitle'>>

interface ChosenTracks {
  readonly choice: TrackChoice
  readonly reopens: boolean
  readonly showsSubtitleAtOnce: boolean
}

function areSameTracks(one: TrackChoice, other: TrackChoice): boolean {
  return (
    one.audioIndex === other.audioIndex &&
    one.subtitle?.Index === other.subtitle?.Index
  )
}

function chooseTracks(
  playing: TrackChoice,
  opening: TrackChoice | null,
  change: TrackChange
): ChosenTracks | null {
  const latest = opening ?? playing
  const choice = { ...latest, ...change }
  if (areSameTracks(latest, choice)) return null
  const subtitleReopens = changeReopensStream(playing.subtitle, choice.subtitle)
  return {
    choice,
    reopens:
      opening !== null ||
      choice.audioIndex !== playing.audioIndex ||
      subtitleReopens,
    showsSubtitleAtOnce: !subtitleReopens
  }
}

export { chooseTracks, type TrackChange }
