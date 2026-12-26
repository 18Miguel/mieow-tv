const STEP = 200

interface Heights {
  readonly content: number
  readonly shown: number
}

export function scrolledTo(
  offset: number,
  key: string,
  { content, shown }: Heights
): number {
  const last = Math.max(0, content - shown)
  if (key === 'down') return Math.min(last, offset + STEP)
  if (key === 'up') return Math.max(0, offset - STEP)
  return offset
}
