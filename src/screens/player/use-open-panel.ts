import { useFocusState } from '@/shared/focus/focus-context.ts'
import { isLayerOpen } from '@/shared/focus/screen-stack.ts'

import {
  CONTROLS_HEIGHT,
  HEIGHT_WITH_CARD,
  type MenuName,
  SUMMARY_LAYER,
  heightWithMenu
} from './controls-layout.ts'

interface OpenPanel {
  readonly isOpen: boolean
  readonly controlsHeight: number
}

function useOpenPanel(
  menus: Readonly<Record<MenuName, { readonly options: readonly unknown[] }>>
): OpenPanel {
  const { stack } = useFocusState()
  const openMenu = Object.entries(menus).find(([name]) =>
    isLayerOpen(stack, name)
  )
  if (openMenu) {
    const [, { options }] = openMenu
    return { isOpen: true, controlsHeight: heightWithMenu(options.length) }
  }
  if (isLayerOpen(stack, SUMMARY_LAYER))
    return { isOpen: true, controlsHeight: HEIGHT_WITH_CARD }
  return { isOpen: false, controlsHeight: CONTROLS_HEIGHT }
}

export { useOpenPanel }
