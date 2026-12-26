import { useEffect, useState } from 'react'

function useBriefly<Value>(milliseconds: number) {
  const [value, setValue] = useState<Value | null>(null)

  useEffect(() => {
    if (value === null) return
    const timer = setTimeout(() => setValue(null), milliseconds)
    return () => clearTimeout(timer)
  }, [value, milliseconds])

  return [value, setValue] as const
}

export { useBriefly }
