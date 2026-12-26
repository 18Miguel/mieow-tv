import { useEffect, useState } from 'react'

import type { Session } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'

import {
  type PendingCode,
  askForCode,
  connectProblem,
  waitForApproval
} from './quick-connect.ts'

interface QuickConnect {
  readonly code: string | null
  readonly message: string
  readonly isConnecting: boolean
  readonly connect: (address: string) => Promise<void>
}

function useQuickConnect(
  deviceId: string,
  onSignedIn: (session: Session) => void
): QuickConnect {
  const strings = useStrings()
  const [pending, setPending] = useState<PendingCode | null>(null)
  const [message, setMessage] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)

  const connect = async (address: string) => {
    if (address.trim() === '') return
    setMessage('')
    setIsConnecting(true)
    try {
      setPending(await askForCode(address, deviceId))
    } catch (error) {
      setMessage(connectProblem(error, strings))
    } finally {
      setIsConnecting(false)
    }
  }

  useEffect(() => {
    if (!pending) return
    return waitForApproval(pending, {
      onSignedIn,
      onExpired: () => {
        setPending(null)
        setMessage(strings.codeExpired)
      }
    })
  }, [pending, strings.codeExpired, onSignedIn])

  return { code: pending?.code ?? null, message, isConnecting, connect }
}

export { useQuickConnect }
