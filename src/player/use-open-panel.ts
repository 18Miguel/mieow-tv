import { useLayer } from '@/focus/use-layer.ts'

import {
  AUDIO_TRACKS,
  CONTROLS_HEIGHT,
  HEIGHT_WITH_CARD,
  SUBTITLES,
  SUMMARY_LAYER,
  heightWithMenu
} from './controls-layout.ts'

interface Contents {
  readonly audioOptions: number
  readonly subtitleOptions: number
}

interface OpenPanel {
  readonly isOpen: boolean
  readonly controlsHeight: number
}

function opened(controlsHeight: number): OpenPanel {
  return { isOpen: true, controlsHeight }
}

function useOpenPanel({ audioOptions, subtitleOptions }: Contents): OpenPanel {
  const audio = useLayer(AUDIO_TRACKS)
  const subtitles = useLayer(SUBTITLES)
  const summary = useLayer(SUMMARY_LAYER)
  if (audio.isOpen) return opened(heightWithMenu(audioOptions))
  if (subtitles.isOpen) return opened(heightWithMenu(subtitleOptions))
  if (summary.isOpen) return opened(HEIGHT_WITH_CARD)
  return { isOpen: false, controlsHeight: CONTROLS_HEIGHT }
}

export { useOpenPanel }
