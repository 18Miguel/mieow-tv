import type { ReactNode } from 'react'

import { startingAt } from '@/focus/moves.ts'
import { useLayer } from '@/focus/use-layer.ts'
import { isWatched } from '@/jellyfin/progress.ts'
import { useStrings } from '@/language/language-context.ts'
import { OptionMenu } from '@/ui/option-menu.tsx'

import { type MoreAction, moreActions, needsMenu } from './more-actions.ts'
import { useMoreActions } from './use-more-actions.ts'
import { versionOptions } from './version-options.ts'

const MORE_MENU = 'details-more'
const VERSIONS = 'details-versions'

type ActionOptions = Parameters<typeof useMoreActions>[0]

interface Options extends ActionOptions {
  readonly versionId?: string | undefined
  readonly onChooseVersion?: (versionId: string) => void
}

interface More {
  readonly onlyLabel: string | null
  readonly menu: ReactNode
  readonly press: () => void
}

function useMoreMenu({
  versionId,
  onChooseVersion,
  ...options
}: Options): More {
  const strings = useStrings()
  const menu = useLayer(MORE_MENU)
  const versionMenu = useLayer(VERSIONS)
  const act = useMoreActions(options)
  const { title, video } = options

  const labels: Readonly<Record<MoreAction, string>> = {
    beginning: strings.playFromBeginning,
    watched: isWatched(title) ? strings.markAsUnwatched : strings.markAsWatched,
    trailer: strings.trailer,
    version: strings.chooseVersion
  }

  const openVersions = () =>
    versionMenu.open(
      versionId === undefined ? undefined : startingAt(VERSIONS, versionId)
    )

  const choose = (action: MoreAction) => {
    if (action === 'version') {
      openVersions()
      return
    }
    menu.close()
    act[action]()
  }

  const chooseVersion = (chosenId: string) => {
    menu.close()
    onChooseVersion?.(chosenId)
  }

  const actions = moreActions(title, video)

  const menuShown = () => {
    if (versionMenu.isOpen)
      return (
        <OptionMenu
          key={VERSIONS}
          layer={VERSIONS}
          look="blurred"
          options={versionOptions(title.MediaSources ?? [], strings)}
          current={versionId ?? null}
          onChoose={chooseVersion}
        />
      )
    if (!menu.isOpen) return null
    return (
      <OptionMenu
        key={MORE_MENU}
        layer={MORE_MENU}
        look="blurred"
        options={actions.map((action) => ({
          key: action,
          label: labels[action]
        }))}
        current={null}
        onChoose={(key) => {
          const action = actions.find((offered) => offered === key)
          if (action) choose(action)
        }}
      />
    )
  }

  return needsMenu(actions)
    ? { onlyLabel: null, menu: menuShown(), press: () => menu.open() }
    : { onlyLabel: labels.watched, menu: null, press: act.watched }
}

export { useMoreMenu, type More }
