import { useEffect, useState } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type SeerrAccess, openSeerr } from '@/shared/seerr/open-seerr.ts'

const TRY_AGAIN_AFTER_MS = [10_000, 60_000, 300_000]

function useSeerr(
  client: Pick<JellyfinClient, 'server' | 'send'>
): SeerrAccess | null {
  const [access, setAccess] = useState<SeerrAccess | null>(null)

  useEffect(() => {
    let wanted = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const open = async (tries: number) => {
      const opened = await openSeerr(client)
      if (!wanted) return
      setAccess(opened)
      const wait = TRY_AGAIN_AFTER_MS[tries]
      if (opened === null && wait !== undefined)
        timer = setTimeout(() => void open(tries + 1), wait)
    }
    void open(0)
    return () => {
      wanted = false
      clearTimeout(timer)
    }
  }, [client])

  return access
}

export { useSeerr }
