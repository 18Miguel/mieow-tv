import type { VideoPlayer } from 'expo-video'

import { type JellyfinClient, NO_SUBTITLES } from '@/shared/jellyfin/client.ts'
import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import { TICKS_PER_SECOND } from '@/shared/jellyfin/time.ts'

const REPORT_EVERY_MS = 10_000

type ReportedPlan = Pick<
  PlaybackPlan,
  'sourceId' | 'playSessionId' | 'method' | 'audioIndex' | 'subtitle'
>

interface Options {
  readonly client: Pick<JellyfinClient, 'report'>
  readonly itemId: string
  readonly player: Pick<VideoPlayer, 'playing'>
  readonly now: () => {
    readonly plan: ReportedPlan | null
    readonly seconds: number
  }
}

class ProgressReports {
  private readonly options: Options

  constructor(options: Options) {
    this.options = options
  }

  send(event: 'start' | 'progress' | 'stop'): void {
    const { client, itemId, player, now } = this.options
    const { plan, seconds } = now()
    if (!plan) return
    client
      .report(event, {
        ItemId: itemId,
        MediaSourceId: plan.sourceId,
        PlaySessionId: plan.playSessionId,
        PlayMethod: plan.method,
        AudioStreamIndex: plan.audioIndex,
        SubtitleStreamIndex: plan.subtitle?.Index ?? NO_SUBTITLES,
        PositionTicks: Math.round(seconds * TICKS_PER_SECOND),
        IsPaused: !player.playing,
        CanSeek: true
      })
      .catch((error: unknown) =>
        console.warn(`[player] ${event} not reported`, error)
      )
  }

  keepSending(): () => void {
    const timer = setInterval(() => this.send('progress'), REPORT_EVERY_MS)
    return () => clearInterval(timer)
  }
}

export { ProgressReports }
