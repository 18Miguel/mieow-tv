const STEPS_PER_LEVEL: Readonly<Partial<Record<string, number>>> = {
  hevc: 30,
  h264: 10
}

function videoLevel(
  codec: string | undefined,
  level: number | undefined
): string | null {
  if (!level || level < 0) return null
  const steps = STEPS_PER_LEVEL[codec ?? ''] ?? 1
  return String(Math.round((level / steps) * 10) / 10)
}

export { videoLevel }
