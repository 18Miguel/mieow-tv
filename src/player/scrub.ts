import { jumpTarget } from './jumps.ts'

const SCRUB_STEP_SECONDS = 10
const PREVIEW_WIDTH = 320

function heldSeconds(heldMs: number): number {
  const held = heldMs / 1000
  const steps = Math.floor(2 * held + 4 * held ** 3)
  return steps * SCRUB_STEP_SECONDS
}

type Way = -1 | 1

interface Scrub {
  readonly target: number
  readonly way: Way
}

function wayOf(key: string | null): Way | null {
  if (key === 'left') return -1
  return key === 'right' ? 1 : null
}

function scrubFrom(
  from: number,
  way: Way,
  by: number,
  duration: number | null
): Scrub {
  return { target: jumpTarget(from, way * by, duration ?? 0), way }
}

function sheetsToLoad(
  shown: number,
  way: Way,
  sheets: number
): readonly number[] {
  const next = shown + way
  return next >= 0 && next < sheets ? [shown, next] : [shown]
}

function previewLeft(
  marker: number,
  previewWidth: number,
  timelineWidth: number
): number {
  const centred = marker - previewWidth / 2
  return Math.max(0, Math.min(centred, timelineWidth - previewWidth))
}

export {
  SCRUB_STEP_SECONDS,
  PREVIEW_WIDTH,
  heldSeconds,
  wayOf,
  scrubFrom,
  sheetsToLoad,
  previewLeft,
  type Way,
  type Scrub
}
