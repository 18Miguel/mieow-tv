import { type VideoPlayer, createVideoPlayer } from 'expo-video'
import { useEffect, useRef, useState } from 'react'

import { type JellyfinClient, NO_SUBTITLES } from '@/shared/jellyfin/client.ts'
import {
  type PlaybackPlan,
  type StreamChoice,
  planPlayback
} from '@/shared/jellyfin/playback.ts'
import type { Quality } from '@/shared/jellyfin/quality.ts'
import { TICKS_PER_SECOND, secondsFromTicks } from '@/shared/jellyfin/time.ts'
import type { MediaItem, MediaStream } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

import { type FirstStreamOptions, planFirstStream } from './first-stream.ts'
import { jumpTarget, settleDelay } from './jumps.ts'
import { type StreamChange, chooseStream } from './stream-choice.ts'
import { drawSubtitleOnTv } from './tv-subtitle.ts'

const REPORT_EVERY_MS = 10_000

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
  const resumeAt = useRef(0)
  const position = useRef(0)
  const request = useRef(0)
  const wantsToPlay = useRef(true)
  const soughtAt = useRef<number | null>(null)
  const settling = useRef<ReturnType<typeof setTimeout> | null>(null)

  const follow = (next: PlaybackPlan) => {
    active.current = next
    setPlan(next)
  }

  const moveTo = (next: number) => {
    position.current = next
    setSeconds(next)
  }

  const cancelSeek = () => {
    if (settling.current) clearTimeout(settling.current)
    settling.current = null
  }

  const dropOpening = () => {
    request.current++
    opening.current = null
    setLoading(false)
  }

  const report = (event: 'start' | 'progress' | 'stop') => {
    const current = active.current
    if (!current) return
    client
      .report(event, {
        ItemId: item.Id,
        MediaSourceId: current.sourceId,
        PlaySessionId: current.playSessionId,
        PlayMethod: current.method,
        AudioStreamIndex: current.audioIndex,
        SubtitleStreamIndex: current.subtitle?.Index ?? NO_SUBTITLES,
        PositionTicks: Math.round(position.current * TICKS_PER_SECOND),
        IsPaused: !player.playing,
        CanSeek: true
      })
      .catch((error: unknown) =>
        console.warn(`[player] ${event} not reported`, error)
      )
  }

  const open = async (from: number, choice?: StreamChoice) => {
    const id = ++request.current
    opening.current = choice ?? null
    setLoading(true)
    moveTo(from)
    try {
      const next = await (choice
        ? planPlayback(client, item.Id, choice)
        : planFirstStream(client, item.Id, firstStream))
      if (id !== request.current) return
      opening.current = null
      if (active.current) report('stop')
      follow(next)
      cancelSeek()
      resumeAt.current = position.current
      console.log(
        `[player] ${next.method}, audio ${next.audioIndex ?? 'default'}`
      )
      await player.replaceAsync({ uri: next.url })
      if (id !== request.current) return
      if (wantsToPlay.current) player.play()
      report('start')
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

  const seekTo = (target: number) => {
    moveTo(target)
    if (resumeAt.current > 0) {
      resumeAt.current = target
      return
    }
    const sinceLastSeek =
      soughtAt.current === null ? null : Date.now() - soughtAt.current
    cancelSeek()
    settling.current = setTimeout(() => {
      settling.current = null
      soughtAt.current = Date.now()
      player.currentTime = target
    }, settleDelay(sinceLastSeek))
  }

  const jump = (by: number) =>
    seekTo(jumpTarget(position.current, by, player.duration))

  const countAsFinished = () => {
    cancelSeek()
    position.current = Math.max(
      position.current,
      active.current?.duration ?? player.duration
    )
  }

  const changeStream = (change: StreamChange) => {
    const current = active.current
    if (!current) return
    const chosen = chooseStream(current, opening.current, change)
    if (!chosen) return
    if (chosen.showsSubtitleAtOnce) {
      follow({ ...current, subtitle: chosen.choice.subtitle })
      if (prefersTvSubtitles) drawSubtitleOnTv(player, active.current)
    }
    if (chosen.reopens) void open(position.current, chosen.choice)
    else report('progress')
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
        if (resumeAt.current > 0) player.currentTime = resumeAt.current
        resumeAt.current = 0
      }),
      player.addListener('subtitleTrackChange', ({ subtitleTrack }) =>
        setTvDrawsSubtitle(subtitleTrack != null)
      ),
      player.addListener('timeUpdate', ({ currentTime }) => {
        const isSettled = resumeAt.current === 0 && settling.current === null
        if (isSettled) moveTo(currentTime)
      }),
      player.addListener('playingChange', ({ isPlaying }) => {
        setPlaying(isPlaying)
        report('progress')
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
        cancelSeek()
        dropOpening()
        setHasEnded(true)
      })
    ]
    const timer = setInterval(() => report('progress'), REPORT_EVERY_MS)
    void open(secondsFromTicks(item.UserData?.PlaybackPositionTicks) ?? 0)
    return () => {
      request.current++
      clearInterval(timer)
      cancelSeek()
      for (const subscription of subscriptions) subscription.remove()
      report('stop')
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
    jump,
    seekTo,
    countAsFinished,
    chooseAudio,
    chooseSubtitle,
    chooseQuality
  }
}

export { usePlayback, type Playback }
