import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { OptionMenu } from '@/ui/option-menu.tsx'

import { actionLabels, episodeActions } from './more-actions.ts'
import { type ActionOptions, useMoreActions } from './use-more-actions.ts'

const EPISODE_MENU = 'details-episode'

interface Props extends Omit<ActionOptions, 'title' | 'video'> {
  readonly episode: MediaItem
  readonly onClose: () => void
}

function EpisodeMenu({ episode, onClose, ...options }: Props) {
  const labels = actionLabels(episode, useStrings())
  const act = useMoreActions({ ...options, title: episode, video: episode })
  const actions = episodeActions(episode)

  const choose = (key: string) => {
    const action = actions.find((offered) => offered === key)
    onClose()
    if (action) act[action]()
  }

  return (
    <OptionMenu
      layer={EPISODE_MENU}
      look="blurred"
      options={actions.map((action) => ({
        key: action,
        label: labels[action]
      }))}
      current={null}
      onChoose={choose}
    />
  )
}

export { EPISODE_MENU, EpisodeMenu }
