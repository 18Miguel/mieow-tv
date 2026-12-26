import { MENU_ROWS_SHOWN, menuHeight } from '@/shared/ui/menu-size.ts'

const CONTROLS_LAYER = 'player-controls'
const CONTROLS_COLUMN = 'player-column'
const TIMELINE = 'timeline'
const AUDIO_TRACKS = 'audio-tracks'
const SUBTITLES = 'subtitles'
const QUALITY = 'quality'
const SUMMARY_LAYER = 'player-summary'
const SIMILAR = 'similar'
const NEXT_EPISODE_LAYER = 'next-episode'

type MenuName = typeof AUDIO_TRACKS | typeof SUBTITLES | typeof QUALITY

const CONTROLS_BOTTOM = 52
const CONTROLS_GAP = 16
const CONTROLS_HEIGHT = 240

const MENU_BOTTOM = 146

const CARD_HEIGHT = 320
const CARD_PADDING = 23
const HEIGHT_WITH_CARD = CONTROLS_BOTTOM + CARD_HEIGHT

const TALLEST_CONTROLS = heightWithMenu(MENU_ROWS_SHOWN)

function heightWithMenu(options: number): number {
  return Math.max(CONTROLS_HEIGHT, MENU_BOTTOM + menuHeight(options))
}

export {
  AUDIO_TRACKS,
  CARD_HEIGHT,
  CARD_PADDING,
  CONTROLS_BOTTOM,
  CONTROLS_COLUMN,
  CONTROLS_GAP,
  CONTROLS_HEIGHT,
  CONTROLS_LAYER,
  HEIGHT_WITH_CARD,
  NEXT_EPISODE_LAYER,
  QUALITY,
  SIMILAR,
  SUBTITLES,
  SUMMARY_LAYER,
  TALLEST_CONTROLS,
  TIMELINE,
  heightWithMenu,
  type MenuName
}
