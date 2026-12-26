export function addJump(total: number | null, by: number): number {
  const isSameWay = total !== null && Math.sign(total) === Math.sign(by)
  return isSameWay ? total + by : by
}
