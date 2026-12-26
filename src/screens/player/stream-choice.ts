import {
  type StreamChoice,
  changeReopensStream
} from '@/shared/jellyfin/playback.ts'

type ChosenTracks = Pick<StreamChoice, 'audioIndex' | 'subtitle' | 'quality'>

type StreamChange = Partial<ChosenTracks>

interface ChosenStream {
  readonly choice: StreamChoice
  readonly reopens: boolean
  readonly showsSubtitleAtOnce: boolean
}

function isSameStream(one: ChosenTracks, other: ChosenTracks): boolean {
  return (
    one.audioIndex === other.audioIndex &&
    one.subtitle?.Index === other.subtitle?.Index &&
    one.quality === other.quality
  )
}

function chooseStream(
  playing: StreamChoice,
  opening: StreamChoice | null,
  change: StreamChange
): ChosenStream | null {
  const latest = opening ?? playing
  const choice = { ...latest, ...change }
  if (isSameStream(latest, choice)) return null
  const subtitleReopens = changeReopensStream(playing.subtitle, choice.subtitle)
  return {
    choice,
    reopens:
      opening !== null ||
      choice.audioIndex !== playing.audioIndex ||
      choice.quality !== playing.quality ||
      subtitleReopens,
    showsSubtitleAtOnce: !subtitleReopens
  }
}

export { chooseStream, isSameStream, type StreamChange }
