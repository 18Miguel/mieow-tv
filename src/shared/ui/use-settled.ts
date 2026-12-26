import { useEffect, useState } from 'react'

function useSettled<Value extends object>(
  value: Value | null,
  milliseconds: number
): Value | null {
  const [settled, setSettled] = useState(value)

  useEffect(() => {
    if (value === settled) return
    const wait = settled === null ? 0 : milliseconds
    const timer = setTimeout(() => setSettled(value), wait)
    return () => clearTimeout(timer)
  }, [value, settled, milliseconds])

  return settled
}

export { useSettled }
