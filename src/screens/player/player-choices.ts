import type { PlaybackPlan } from '@/shared/jellyfin/playback.ts'
import {
  type Quality,
  qualityFor,
  qualityKey
} from '@/shared/jellyfin/quality.ts'
import type { MediaStream } from '@/shared/jellyfin/types.ts'
import type { Formats } from '@/shared/language/formats.ts'
import type { Strings } from '@/shared/language/strings.ts'
import type { Option } from '@/shared/ui/option.ts'

import {
  AUDIO_TRACKS,
  type MenuName,
  QUALITY,
  SUBTITLES
} from './controls-layout.ts'
import { qualityOptions } from './quality-options.ts'
import { OFF, audioOptions, subtitleOptions } from './track-options.ts'

interface Choices {
  readonly options: readonly Option[]
  readonly current: string | null
  readonly onChoose: (key: string) => void
}

type PlayerChoices = Readonly<Record<MenuName, Choices>>

type Playing = Pick<
  PlaybackPlan,
  | 'audio'
  | 'audioIndex'
  | 'subtitles'
  | 'subtitle'
  | 'pictureSize'
  | 'file'
  | 'quality'
>

interface Actions {
  readonly chooseAudio: (index: number) => void
  readonly chooseSubtitle: (subtitle: MediaStream | null) => void
  readonly chooseQuality: (quality: Quality | null) => void
}

function playerChoices(
  plan: Playing | null,
  { chooseAudio, chooseSubtitle, chooseQuality }: Actions,
  strings: Pick<Strings, 'track' | 'off' | 'original'>,
  formats: Pick<Formats, 'bitrate'>
): PlayerChoices {
  const subtitles = plan?.subtitles ?? []
  return {
    [AUDIO_TRACKS]: {
      options: audioOptions(plan?.audio ?? [], strings),
      current: plan?.audioIndex === undefined ? null : String(plan.audioIndex),
      onChoose: (key) => chooseAudio(Number(key))
    },
    [SUBTITLES]: {
      options: subtitleOptions(subtitles, strings),
      current: plan?.subtitle ? String(plan.subtitle.Index) : OFF,
      onChoose: (key) =>
        chooseSubtitle(
          subtitles.find(({ Index }) => String(Index) === key) ?? null
        )
    },
    [QUALITY]: {
      options: qualityOptions(
        plan?.pictureSize ?? null,
        plan?.file.bitrate,
        strings,
        formats
      ),
      current: qualityKey(plan?.quality ?? null),
      onChoose: (key) => chooseQuality(qualityFor(key))
    }
  }
}

export { playerChoices, type Choices, type PlayerChoices }
