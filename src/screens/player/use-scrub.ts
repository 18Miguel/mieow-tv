import { useEffect, useState } from 'react'

import { useHeldKey } from '@/shared/focus/use-held-key.ts'
import { useLayer } from '@/shared/focus/use-layer.ts'
import { usePressHandler } from '@/shared/focus/use-press-handler.ts'

import {
  SCRUB_STEP_SECONDS,
  type Scrub,
  type Way,
  heldSeconds,
  scrubFrom,
  wayOf
} from './scrub.ts'

const SCRUB_LAYER = 'player-scrub'
const MOVE_EVERY_MS = 100

interface Options {
  readonly seconds: number
  readonly duration: number | null
  readonly canStart: boolean
  readonly onConfirm: (seconds: number) => void
}

function useScrub({ seconds, duration, canStart, onConfirm }: Options) {
  const { isOpen, open, close } = useLayer(SCRUB_LAYER)
  const [scrub, setScrub] = useState<Scrub | null>(null)
  const heldKey = useHeldKey()
  const heldWay = isOpen ? wayOf(heldKey) : null

  const step = (way: Way) => {
    open()
    setScrub((current) =>
      scrubFrom(current?.target ?? seconds, way, SCRUB_STEP_SECONDS, duration)
    )
  }

  const confirm = () => {
    if (scrub) onConfirm(scrub.target)
    close()
  }

  usePressHandler((key) => {
    const way = wayOf(key)
    if (way !== null && (canStart || isOpen)) step(way)
    if (key === 'select' && isOpen) confirm()
  })

  useEffect(() => {
    if (!isOpen) setScrub(null)
  }, [isOpen])

  useEffect(() => {
    if (heldWay === null) return
    const heldSince = Date.now()
    let movedSoFar = 0
    const timer = setInterval(() => {
      const total = heldSeconds(Date.now() - heldSince)
      const by = total - movedSoFar
      if (by === 0) return
      movedSoFar = total
      setScrub(
        (current) => current && scrubFrom(current.target, heldWay, by, duration)
      )
    }, MOVE_EVERY_MS)
    return () => clearInterval(timer)
  }, [heldWay, duration])

  return { scrub: isOpen ? scrub : null, cancel: close }
}

export { useScrub }
