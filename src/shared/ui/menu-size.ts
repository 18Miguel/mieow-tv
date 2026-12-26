const MENU_LEFT = 7
const MENU_WIDTH = 680
const MENU_PADDING = 12
const MENU_ROW_HEIGHT = 72
const MENU_ROWS_SHOWN = 6
const ROWS_ABOVE_ON_OPENING = 2

function menuRows(options: number): number {
  return Math.min(options, MENU_ROWS_SHOWN)
}

function firstRowOnOpening(focusedRow: number, options: number): number {
  const last = options - menuRows(options)
  return Math.max(0, Math.min(focusedRow - ROWS_ABOVE_ON_OPENING, last))
}

function firstRowShowing(
  focusedRow: number,
  firstRow: number,
  options: number
): number {
  const rows = menuRows(options)
  const kept = Math.min(firstRow, options - rows)
  if (focusedRow < kept) return focusedRow
  return Math.max(kept, focusedRow - rows + 1)
}

function menuHeight(options: number): number {
  return menuRows(options) * MENU_ROW_HEIGHT + 2 * MENU_PADDING
}

export {
  MENU_LEFT,
  MENU_PADDING,
  MENU_ROWS_SHOWN,
  MENU_ROW_HEIGHT,
  MENU_WIDTH,
  firstRowOnOpening,
  firstRowShowing,
  menuHeight,
  menuRows
}
