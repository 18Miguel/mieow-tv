import {
  JellyfinClient,
  JellyfinError,
  normalizeServer
} from '@/shared/jellyfin/client.ts'
import type { Session } from '@/shared/jellyfin/types.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import type { Strings } from '@/shared/language/strings.ts'

const POLL_MS = 3000

interface PendingCode {
  readonly client: Pick<JellyfinClient, 'finishQuickConnect'>
  readonly code: string
  readonly secret: string
}

interface Outcomes {
  readonly onSignedIn: (session: Session) => void
  readonly onExpired: () => void
}

async function askForCode(
  address: string,
  deviceId: string
): Promise<PendingCode> {
  const client = new JellyfinClient(normalizeServer(address), deviceId)
  const { Code, Secret } = await client.startQuickConnect()
  return { client, code: Code, secret: Secret }
}

function connectProblem(error: unknown, strings: Strings): string {
  const isTurnedOff = error instanceof JellyfinError && error.status === 401
  return isTurnedOff ? strings.quickConnectOff : problemText(error, strings)
}

function waitForApproval(
  { client, secret }: Pick<PendingCode, 'client' | 'secret'>,
  { onSignedIn, onExpired }: Outcomes
): () => void {
  let isWaiting = true
  let timer: ReturnType<typeof setTimeout>

  const askAgainLater = () => {
    timer = setTimeout(ask, POLL_MS)
  }

  const ask = async () => {
    const answer = await approval(client, secret)
    if (!isWaiting) return
    if (answer === 'waiting') askAgainLater()
    else if (answer === 'expired') onExpired()
    else onSignedIn(answer)
  }

  askAgainLater()
  return () => {
    isWaiting = false
    clearTimeout(timer)
  }
}

async function approval(
  client: PendingCode['client'],
  secret: string
): Promise<Session | 'waiting' | 'expired'> {
  try {
    return (await client.finishQuickConnect(secret)) ?? 'waiting'
  } catch (error) {
    return error instanceof JellyfinError ? 'expired' : 'waiting'
  }
}

export { askForCode, connectProblem, waitForApproval, type PendingCode }
