import { useEffect, useState } from 'react'

function useBriefly<Value>(timeFor: (value: Value) => number) {
  const [value, setValue] = useState<Value | null>(null)

  useEffect(() => {
    if (value === null) return
    const timer = setTimeout(() => setValue(null), timeFor(value))
    return () => clearTimeout(timer)
  }, [value, timeFor])

  return [value, setValue] as const
}

export { useBriefly }
