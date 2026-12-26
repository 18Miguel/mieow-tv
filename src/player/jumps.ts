function addJump(total: number | null, by: number): number {
  const isSameWay = total !== null && Math.sign(total) === Math.sign(by)
  return isSameWay ? total + by : by
}

function jumpTarget(from: number, by: number, duration: number): number {
  const target = Math.max(0, from + by)
  return duration > 0 ? Math.min(target, duration) : target
}

function settleDelay(sinceLastSeekMs: number | null): number {
  const hasJustSought = sinceLastSeekMs !== null && sinceLastSeekMs < 4000
  return hasJustSought ? 800 : 250
}

export { addJump, jumpTarget, settleDelay }
