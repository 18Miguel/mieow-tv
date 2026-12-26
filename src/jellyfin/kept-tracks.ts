import type { PlaybackPlan } from './playback.ts'
import type { MediaStream } from './types.ts'

interface UsedTracks {
  readonly audio: MediaStream | null
  readonly subtitle: MediaStream | null
}

type AvailableTracks = Pick<PlaybackPlan, 'audio' | 'subtitles'>

function usedTracks({
  audio,
  audioIndex,
  subtitle
}: Pick<PlaybackPlan, 'audio' | 'audioIndex' | 'subtitle'>): UsedTracks {
  return {
    audio: audio.find(({ Index }) => Index === audioIndex) ?? null,
    subtitle
  }
}

function keptTracks(
  { audio, subtitles }: AvailableTracks,
  picked: UsedTracks,
  used: UsedTracks
): UsedTracks {
  return {
    audio: used.audio
      ? closestTrack(audio, picked.audio, used.audio)
      : picked.audio,
    subtitle:
      used.subtitle && closestTrack(subtitles, picked.subtitle, used.subtitle)
  }
}

function closestTrack(
  tracks: readonly MediaStream[],
  picked: MediaStream | null,
  { Language, DisplayTitle }: MediaStream
): MediaStream | null {
  if (Language === undefined) return picked
  const inLanguage = tracks.filter((track) => track.Language === Language)
  return (
    inLanguage.find((track) => track.DisplayTitle === DisplayTitle) ??
    inLanguage.find((track) => track.Index === picked?.Index) ??
    inLanguage[0] ??
    picked
  )
}

export { keptTracks, usedTracks, type UsedTracks }
