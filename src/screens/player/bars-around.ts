import type { Box } from '@/shared/fit-picture.ts'
import type { Size } from '@/shared/size.ts'

const BAR_OVERLAP = 8

function barsAround(picture: Box, screen: Size): readonly Box[] {
  return [
    ...barsAboveAndBelow(picture, screen),
    ...barsAtTheSides(picture, screen)
  ]
}

function barsAboveAndBelow(picture: Box, screen: Size): readonly Box[] {
  if (Math.round(picture.top) <= 0) return []
  const bar = {
    left: 0,
    width: screen.width,
    height: picture.top + BAR_OVERLAP
  }
  return [
    { ...bar, top: 0 },
    { ...bar, top: screen.height - bar.height }
  ]
}

function barsAtTheSides(picture: Box, screen: Size): readonly Box[] {
  if (Math.round(picture.left) <= 0) return []
  const bar = {
    top: 0,
    width: picture.left + BAR_OVERLAP,
    height: screen.height
  }
  return [
    { ...bar, left: 0 },
    { ...bar, left: screen.width - bar.width }
  ]
}

export { barsAround }
