const MENU_LEFT = 7
const MENU_WIDTH = 680
const MENU_PADDING = 12
const MENU_ROW_HEIGHT = 72
const MENU_ROWS_SHOWN = 6

function menuRows(options: number): number {
  return Math.min(options, MENU_ROWS_SHOWN)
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
  menuHeight,
  menuRows
}
