const ROW_HEIGHT = 324
const BUTTONS_BOTTOM = 147
const DRAWN_ABOVE = 4
const DRAWN_BELOW = 2

function scrolledBy(focusedRow: number | null): number {
  return focusedRow === null ? 0 : (focusedRow + 1) * ROW_HEIGHT
}

function isNearFocus(row: number, focusedRow: number): boolean {
  const distance = row - focusedRow
  return -DRAWN_ABOVE <= distance && distance <= DRAWN_BELOW
}

export { BUTTONS_BOTTOM, ROW_HEIGHT, isNearFocus, scrolledBy }
