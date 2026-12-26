import { type VideoPlayer, createVideoPlayer } from 'expo-video'
import { useEffect, useRef, useState } from 'react'

import type { JellyfinClient } from '../jellyfin/client.ts'
import { type PlaybackPlan, planPlayback } from '../jellyfin/playback.ts'
import { TICKS_PER_SECOND, secondsFromTicks } from '../jellyfin/time.ts'
import type { MediaItem } from '../jellyfin/types.ts'
import { useStrings } from '../language/language-context.ts'
import { problemText } from '../language/problem-text.ts'

const REPORT_EVERY_MS = 10_000

export interface Playback {
  readonly player: VideoPlayer
  readonly plan: PlaybackPlan | null
  readonly seconds: number
  readonly playing: boolean
  readonly message: string
  readonly showMessage: (message: string) => void
  readonly play: () => void
  readonly pause: () => void
  readonly jump: (seconds: number) => void
  readonly reopen: (audioIndex?: number, burnIndex?: number) => void
}

export function usePlayback(
  client: JellyfinClient,
  item: Pick<MediaItem, 'Id' | 'UserData'>,
  onEnd: () => void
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
  const [message, setMessage] = useState(strings.loading)
  const active = useRef<PlaybackPlan | null>(null)
  const resumeAt = useRef(0)
  const position = useRef(0)
  const request = useRef(0)
  const wantsToPlay = useRef(true)

  const moveTo = (next: number) => {
    position.current = next
    setSeconds(next)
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
        PositionTicks: Math.round(position.current * TICKS_PER_SECOND),
        IsPaused: !player.playing,
        CanSeek: true
      })
      .catch((error: unknown) =>
        console.warn(`[player] ${event} not reported`, error)
      )
  }

  const open = async (
    from: number,
    audioIndex?: number,
    burnIndex?: number
  ) => {
    const id = ++request.current
    setMessage(strings.loading)
    try {
      const next = await planPlayback(client, item.Id, audioIndex, burnIndex)
      if (id !== request.current) return
      if (active.current) report('stop')
      active.current = next
      resumeAt.current = from
      moveTo(from)
      setPlan(next)
      console.log(
        `[player] ${next.method}, audio ${next.audioIndex ?? 'default'}`
      )
      await player.replaceAsync({ uri: next.url })
      if (id !== request.current) return
      if (wantsToPlay.current) player.play()
      report('start')
    } catch (error) {
      if (id === request.current) setMessage(problemText(error, strings))
    }
  }

  const play = () => {
    wantsToPlay.current = true
    player.play()
  }

  const pause = () => {
    wantsToPlay.current = false
    player.pause()
  }

  const jump = (by: number) => {
    if (resumeAt.current > 0) {
      resumeAt.current = Math.max(0, resumeAt.current + by)
      return moveTo(resumeAt.current)
    }
    player.seekBy(by)
    moveTo(player.currentTime)
  }

  useEffect(() => {
    const subscriptions = [
      player.addListener('sourceLoad', ({ availableAudioTracks }) => {
        const wanted = active.current?.audioTrackPosition
        const track = wanted == null ? undefined : availableAudioTracks[wanted]
        if (track && track.id !== player.audioTrack?.id)
          player.audioTrack = track
        if (resumeAt.current > 0) player.currentTime = resumeAt.current
        resumeAt.current = 0
      }),
      player.addListener('timeUpdate', ({ currentTime }) => {
        if (resumeAt.current === 0) moveTo(currentTime)
      }),
      player.addListener('playingChange', ({ isPlaying }) => {
        setPlaying(isPlaying)
        report('progress')
      }),
      player.addListener('statusChange', ({ status, error }) => {
        if (status === 'readyToPlay') setMessage('')
        if (status === 'loading') setMessage(strings.loading)
        if (status === 'error') {
          setMessage(
            error
              ? strings.playbackFailedBecause(error.message)
              : strings.playbackFailed
          )
        }
      }),
      player.addListener('playToEnd', onEnd)
    ]
    const timer = setInterval(() => report('progress'), REPORT_EVERY_MS)
    void open(secondsFromTicks(item.UserData?.PlaybackPositionTicks) ?? 0)
    return () => {
      request.current++
      clearInterval(timer)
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
    message,
    showMessage: setMessage,
    play,
    pause,
    jump,
    reopen: (audioIndex, burnIndex) =>
      void open(position.current, audioIndex, burnIndex)
  }
}
