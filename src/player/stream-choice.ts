import { type StreamChoice, changeReopensStream } from '@/jellyfin/playback.ts'

type StreamChange = Partial<
  Pick<StreamChoice, 'audioIndex' | 'subtitle' | 'quality'>
>

interface ChosenStream {
  readonly choice: StreamChoice
  readonly reopens: boolean
  readonly showsSubtitleAtOnce: boolean
}

function isSameStream(one: StreamChoice, other: StreamChoice): boolean {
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

export { chooseStream, type StreamChange }
