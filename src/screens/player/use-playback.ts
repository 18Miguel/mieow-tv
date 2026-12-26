import { type VideoPlayer, createVideoPlayer } from 'expo-video'
import { useEffect, useRef, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import {
  type PlaybackPlan,
  type StreamChoice,
  planPlayback
} from '@/shared/jellyfin/playback.ts'
import type { Quality } from '@/shared/jellyfin/quality.ts'
import { secondsFromTicks } from '@/shared/jellyfin/time.ts'
import type { MediaItem, MediaStream } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

import { type FirstStreamOptions, planFirstStream } from './first-stream.ts'
import { ProgressReports } from './progress-reports.ts'
import { Seeking } from './seeking.ts'
import { type StreamChange, chooseStream } from './stream-choice.ts'
import { drawSubtitleOnTv } from './tv-subtitle.ts'

interface Playback {
  readonly player: VideoPlayer
  readonly plan: PlaybackPlan | null
  readonly seconds: number
  readonly playing: boolean
  readonly isPaused: boolean
  readonly loading: boolean
  readonly hasEnded: boolean
  readonly tvDrawsSubtitle: boolean
  readonly play: () => void
  readonly pause: () => void
  readonly jump: (by: number) => void
  readonly seekTo: (seconds: number) => void
  readonly countAsFinished: () => void
  readonly chooseAudio: (index: number) => void
  readonly chooseSubtitle: (subtitle: MediaStream | null) => void
  readonly chooseQuality: (quality: Quality | null) => void
}

function usePlayback(
  client: JellyfinClient,
  item: Pick<MediaItem, 'Id' | 'UserData'>,
  firstStream: FirstStreamOptions,
  prefersTvSubtitles: boolean,
  onProblem: (problem: string) => void
): Playback {
  const strings = useStrings()
  const [player] = useState(() => {
    const created = createVideoPlayer(null)
    created.timeUpdateEventInterval = 0.25
    return created
  })
  const [plan, setPlan] = useState<PlaybackPlan | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [loading, setLoading] = useState(true)
  const [hasEnded, setHasEnded] = useState(false)
  const [tvDrawsSubtitle, setTvDrawsSubtitle] = useState(false)
  const active = useRef<PlaybackPlan | null>(null)
  const opening = useRef<StreamChoice | null>(null)
  const request = useRef(0)
  const wantsToPlay = useRef(true)
  const [seeking] = useState(() => new Seeking(player, setSeconds))
  const [reports] = useState(
    () =>
      new ProgressReports({
        client,
        itemId: item.Id,
        player,
        now: () => ({ plan: active.current, seconds: seeking.seconds })
      })
  )

  const follow = (next: PlaybackPlan) => {
    active.current = next
    setPlan(next)
  }

  const dropOpening = () => {
    request.current++
    opening.current = null
    setLoading(false)
  }

  const open = async (from: number, choice?: StreamChoice) => {
    const id = ++request.current
    opening.current = choice ?? null
    setLoading(true)
    seeking.openAt(from)
    try {
      const next = await (choice
        ? planPlayback(client, item.Id, choice)
        : planFirstStream(client, item.Id, firstStream))
      if (id !== request.current) return
      opening.current = null
      if (active.current) reports.send('stop')
      follow(next)
      seeking.resumeOnceLoaded()
      console.log(
        `[player] ${next.method}, audio ${next.audioIndex ?? 'default'}`
      )
      await player.replaceAsync({ uri: next.url })
      if (id !== request.current) return
      if (wantsToPlay.current) player.play()
      reports.send('start')
    } catch (error) {
      if (id !== request.current) return
      opening.current = null
      setLoading(false)
      onProblem(problemText(error, strings))
    }
  }

  const wantToPlay = (wants: boolean) => {
    wantsToPlay.current = wants
    setIsPaused(!wants)
  }

  const play = () => {
    wantToPlay(true)
    player.play()
  }

  const pause = () => {
    wantToPlay(false)
    player.pause()
  }

  const countAsFinished = () =>
    seeking.finishAt(active.current?.duration ?? null)

  const changeStream = (change: StreamChange) => {
    const current = active.current
    if (!current) return
    const chosen = chooseStream(current, opening.current, change)
    if (!chosen) return
    if (chosen.showsSubtitleAtOnce) {
      follow({ ...current, subtitle: chosen.choice.subtitle })
      if (prefersTvSubtitles) drawSubtitleOnTv(player, active.current)
    }
    if (chosen.reopens) void open(seeking.seconds, chosen.choice)
    else reports.send('progress')
  }

  const chooseAudio = (audioIndex: number) => changeStream({ audioIndex })

  const chooseSubtitle = (subtitle: MediaStream | null) =>
    changeStream({ subtitle })

  const chooseQuality = (quality: Quality | null) => changeStream({ quality })

  useEffect(() => {
    const subscriptions = [
      player.addListener('sourceLoad', ({ availableAudioTracks }) => {
        const wanted = active.current?.audioTrackPosition
        const track = wanted == null ? undefined : availableAudioTracks[wanted]
        if (track && track.id !== player.audioTrack?.id)
          player.audioTrack = track
        setTvDrawsSubtitle(false)
        if (prefersTvSubtitles) drawSubtitleOnTv(player, active.current)
        seeking.loaded()
      }),
      player.addListener('subtitleTrackChange', ({ subtitleTrack }) =>
        setTvDrawsSubtitle(subtitleTrack != null)
      ),
      player.addListener('timeUpdate', ({ currentTime }) =>
        seeking.follow(currentTime)
      ),
      player.addListener('playingChange', ({ isPlaying }) => {
        setPlaying(isPlaying)
        reports.send('progress')
      }),
      player.addListener('statusChange', ({ status, error }) => {
        if (status === 'readyToPlay') setLoading(false)
        if (status === 'loading') setLoading(true)
        if (status === 'error') {
          setLoading(false)
          onProblem(
            error
              ? strings.playbackFailedBecause(error.message)
              : strings.playbackFailed
          )
        }
      }),
      player.addListener('playToEnd', () => {
        seeking.cancel()
        dropOpening()
        setHasEnded(true)
      })
    ]
    const stopReports = reports.keepSending()
    void open(secondsFromTicks(item.UserData?.PlaybackPositionTicks) ?? 0)
    return () => {
      request.current++
      stopReports()
      seeking.cancel()
      for (const subscription of subscriptions) subscription.remove()
      reports.send('stop')
      player.release()
    }
  }, [])

  return {
    player,
    plan,
    seconds,
    playing,
    isPaused,
    loading,
    hasEnded,
    tvDrawsSubtitle,
    play,
    pause,
    jump: (by) => seeking.jump(by),
    seekTo: (target) => seeking.seekTo(target),
    countAsFinished,
    chooseAudio,
    chooseSubtitle,
    chooseQuality
  }
}

export { usePlayback, type Playback }
