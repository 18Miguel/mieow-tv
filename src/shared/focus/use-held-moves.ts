import { useEffect, useRef } from 'react'

import type { Direction } from './moves.ts'
import { useHeldKey } from './use-held-key.ts'

const MOVE_EVERY_MS = 130
const ALONG_THE_ROW: readonly Direction[] = ['left', 'right']
const EVERY_WAY: readonly Direction[] = ['up', 'down', 'left', 'right']

function useHeldMoves(
  directions: readonly Direction[],
  moveTo: (direction: Direction) => void
) {
  const heldKey = useHeldKey()
  const held = directions.find((direction) => direction === heldKey) ?? null
  const move = useRef(moveTo)

  useEffect(() => {
    move.current = moveTo
  }, [moveTo])

  useEffect(() => {
    if (held === null) return
    const timer = setInterval(() => move.current(held), MOVE_EVERY_MS)
    return () => clearInterval(timer)
  }, [held])
}

export { ALONG_THE_ROW, EVERY_WAY, useHeldMoves }
