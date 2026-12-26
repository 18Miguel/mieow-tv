import type { Size } from '@/size.ts'

const BAR_OVERLAP = 8

interface Box extends Size {
  readonly left: number
  readonly top: number
}

function fitPicture(picture: Size, screen: Size): Box {
  const scale = Math.min(
    screen.width / picture.width,
    screen.height / picture.height
  )
  const width = picture.width * scale
  const height = picture.height * scale
  return {
    left: (screen.width - width) / 2,
    top: (screen.height - height) / 2,
    width,
    height
  }
}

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

export { fitPicture, barsAround, type Box }
