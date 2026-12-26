type ScreenEdge = 'left' | 'right'

const ROOM_TO_EDGE = 98

function hintShift(
  width: number,
  buttonWidth: number,
  edge: ScreenEdge | undefined
): number {
  if (edge === undefined || width / 2 <= ROOM_TO_EDGE) return 0
  const toButtonEdge = (width - buttonWidth) / 2
  return edge === 'left' ? toButtonEdge : -toButtonEdge
}

export { hintShift, type ScreenEdge }
