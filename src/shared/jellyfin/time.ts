const TICKS_PER_SECOND = 10_000_000

function secondsFromTicks(ticks: number | undefined): number | null {
  return ticks ? ticks / TICKS_PER_SECOND : null
}

function ticksFromMinutes(minutes: number): number {
  return minutes * 60 * TICKS_PER_SECOND
}

function dayFrom(serverDate: string | undefined): Date | null {
  const [, year, month, day] =
    /^(\d{4})-(\d{2})-(\d{2})/.exec(serverDate ?? '') ?? []
  return year === undefined
    ? null
    : new Date(Number(year), Number(month) - 1, Number(day))
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export {
  TICKS_PER_SECOND,
  dayFrom,
  formatTime,
  secondsFromTicks,
  ticksFromMinutes
}
