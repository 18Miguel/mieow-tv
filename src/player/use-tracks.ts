import { useState } from 'react'

import type { JellyfinClient } from '../jellyfin/client.ts'
import { type Cue, parseCues, textAt } from '../jellyfin/subtitles.ts'
import type { MediaStream } from '../jellyfin/types.ts'
import { useStrings } from '../language/language-context.ts'
import { problemText } from '../language/problem-text.ts'
import type { Playback } from './use-playback.ts'

const isBurnedIn = (subtitle: MediaStream | undefined) =>
  subtitle !== undefined && !subtitle.IsTextSubtitleStream

export function useTracks(
  client: Pick<JellyfinClient, 'subtitleEvents'>,
  itemId: string,
  {
    plan,
    seconds,
    reopen,
    showMessage
  }: Pick<Playback, 'plan' | 'seconds' | 'reopen' | 'showMessage'>
) {
  const strings = useStrings()
  const [subtitle, setSubtitle] = useState<MediaStream | undefined>()
  const [cues, setCues] = useState<readonly Cue[]>([])

  const nextAudio = () => {
    if (!plan || plan.audio.length < 2) return
    const index = plan.audio.findIndex(
      (stream) => stream.Index === plan.audioIndex
    )
    const next = plan.audio[(index + 1) % plan.audio.length]!
    reopen(next.Index, isBurnedIn(subtitle) ? subtitle?.Index : undefined)
  }

  const loadCues = async (sourceId: string, index: number) => {
    try {
      const events = await client.subtitleEvents(itemId, sourceId, index)
      setSubtitle((current) => {
        if (current?.Index === index) setCues(parseCues(events))
        return current
      })
    } catch (error) {
      showMessage(`${strings.subtitlesFailed} ${problemText(error, strings)}`)
    }
  }

  const nextSubtitle = () => {
    if (!plan) return
    const index = plan.subtitles.findIndex(
      (stream) => stream.Index === subtitle?.Index
    )
    const next = plan.subtitles[index + 1]
    const burn = isBurnedIn(next)
    setSubtitle(next)
    setCues([])
    if (burn || isBurnedIn(subtitle))
      reopen(plan.audioIndex, burn ? next?.Index : undefined)
    if (next && !burn) void loadCues(plan.sourceId, next.Index)
  }

  return { subtitleText: textAt(cues, seconds), nextAudio, nextSubtitle }
}
