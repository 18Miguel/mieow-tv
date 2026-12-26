import type { Session } from '@/shared/jellyfin/types.ts'
import { readStored, writeStored } from '@/shared/stored-file.ts'

const SESSION = 'session'

interface Stored {
  readonly deviceId: string
  readonly session: Session | null
}

function newDeviceId(): string {
  return Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')
}

function loadStored(): Stored {
  const stored = readStored(SESSION) as Stored | null
  if (stored) return stored
  const fresh: Stored = { deviceId: newDeviceId(), session: null }
  saveStored(fresh)
  return fresh
}

function saveStored(stored: Stored): void {
  writeStored(SESSION, stored)
}

export { loadStored, saveStored }
