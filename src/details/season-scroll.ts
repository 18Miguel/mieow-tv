const SEASON_HEIGHT = 324
const BUTTONS_BOTTOM = 147
const DRAWN_ABOVE = 4
const DRAWN_BELOW = 2

function scrolledBy(focusedSeason: number | null): number {
  return focusedSeason === null ? 0 : (focusedSeason + 1) * SEASON_HEIGHT
}

function isNearFocus(season: number, focusedSeason: number): boolean {
  const distance = season - focusedSeason
  return -DRAWN_ABOVE <= distance && distance <= DRAWN_BELOW
}

export { BUTTONS_BOTTOM, SEASON_HEIGHT, isNearFocus, scrolledBy }
