import type { JellyfinClient } from '@/jellyfin/client.ts'
import {
  type UsedTracks,
  keptTracks,
  usedTracks
} from '@/jellyfin/kept-tracks.ts'
import {
  CannotConvertError,
  type PlaybackPlan,
  planPlayback
} from '@/jellyfin/playback.ts'
import type { Quality } from '@/jellyfin/quality.ts'

import { startingQuality } from './quality-options.ts'
import { isSameStream } from './stream-choice.ts'

interface FirstStreamOptions {
  readonly versionId: string | undefined
  readonly tracksToKeep: UsedTracks | undefined
  readonly defaultQuality: Quality | null
}

async function planFirstStream(
  client: JellyfinClient,
  itemId: string,
  options: FirstStreamOptions
): Promise<PlaybackPlan> {
  try {
    return await planInDefaultQuality(client, itemId, options)
  } catch (error) {
    const isDefaultImpossible =
      error instanceof CannotConvertError && options.defaultQuality !== null
    if (!isDefaultImpossible) throw error
    return planInDefaultQuality(client, itemId, {
      ...options,
      defaultQuality: null
    })
  }
}

async function planInDefaultQuality(
  client: JellyfinClient,
  itemId: string,
  { versionId, tracksToKeep, defaultQuality }: FirstStreamOptions
): Promise<PlaybackPlan> {
  const version = versionId === undefined ? undefined : { sourceId: versionId }
  const plan = await planPlayback(client, itemId, version)
  const picked = usedTracks(plan)
  const { audio, subtitle } = tracksToKeep
    ? keptTracks(plan, picked, tracksToKeep)
    : picked
  const choice = {
    sourceId: plan.sourceId,
    audioIndex: audio?.Index,
    subtitle,
    quality: startingQuality(defaultQuality, plan.pictureSize)
  }
  const asPicked = { ...plan, audioIndex: picked.audio?.Index }
  return isSameStream(asPicked, choice)
    ? plan
    : planPlayback(client, itemId, choice)
}

export { planFirstStream, type FirstStreamOptions }
