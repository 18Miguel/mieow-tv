import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import { type Cue, parseCues, textAt } from '@/shared/jellyfin/subtitles.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'

function useSubtitleText(
  client: Pick<JellyfinClient, 'subtitleEvents'>,
  itemId: string,
  plan: Pick<PlaybackPlan, 'sourceId' | 'subtitle'> | null,
  seconds: number,
  onProblem: (problem: string) => void
): string {
  const strings = useStrings()
  const [cues, setCues] = useState<readonly Cue[]>([])
  const sourceId = plan?.sourceId
  const textIndex = plan?.subtitle?.IsTextSubtitleStream
    ? plan.subtitle.Index
    : undefined

  useEffect(() => {
    setCues([])
    if (sourceId === undefined || textIndex === undefined) return
    let wanted = true
    client.subtitleEvents(itemId, sourceId, textIndex).then(
      (events) => {
        if (wanted) setCues(parseCues(events))
      },
      (error: unknown) => {
        if (wanted)
          onProblem(`${strings.subtitlesFailed} ${problemText(error, strings)}`)
      }
    )
    return () => {
      wanted = false
    }
  }, [client, itemId, sourceId, textIndex, onProblem, strings])

  return textAt(cues, seconds)
}

export { useSubtitleText }
