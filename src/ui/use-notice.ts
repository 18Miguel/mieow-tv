import { useCallback, useEffect, useState } from 'react'

const SHOWN_FOR_MS = 6000

export function useNotice() {
  const [notice, setNotice] = useState<{ readonly text: string } | null>(null)
  const show = useCallback((text: string) => setNotice({ text }), [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), SHOWN_FOR_MS)
    return () => clearTimeout(timer)
  }, [notice])

  return { text: notice?.text ?? null, show }
}
