interface PawStep {
  readonly at: number[]
  readonly opacity: number[]
}

const PAWS = 5
const STEP_MS = 320
const LANDED_MS = 140
const FADES_MS = 640
const GONE_MS = 1120
const ROUND_MS = (PAWS - 1) * STEP_MS + GONE_MS

const PAW_STEPS = Array.from({ length: PAWS }, (_, paw) =>
  stepAt(paw * STEP_MS)
)

function stepAt(start: number): PawStep {
  const moments = [
    { ms: start, opacity: 0 },
    { ms: start + LANDED_MS, opacity: 1 },
    { ms: start + FADES_MS, opacity: 1 },
    { ms: start + GONE_MS, opacity: 0 }
  ]
  if (start > 0) moments.unshift({ ms: 0, opacity: 0 })
  if (start + GONE_MS < ROUND_MS) moments.push({ ms: ROUND_MS, opacity: 0 })
  return {
    at: moments.map(({ ms }) => ms / ROUND_MS),
    opacity: moments.map(({ opacity }) => opacity)
  }
}

export { PAW_STEPS, ROUND_MS, type PawStep }
