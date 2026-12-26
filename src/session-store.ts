import { File, Paths } from 'expo-file-system'

import type { Session } from './jellyfin/types.ts'

interface Stored {
  readonly deviceId: string
  readonly session: Session | null
}

const file = () => new File(Paths.document, 'session.json')

function newDeviceId(): string {
  return Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')
}

function loadStored(): Stored {
  try {
    if (file().exists) return JSON.parse(file().textSync()) as Stored
  } catch (error) {
    console.warn('[session] unreadable, starting again', error)
  }
  const fresh: Stored = { deviceId: newDeviceId(), session: null }
  saveStored(fresh)
  return fresh
}

function saveStored(stored: Stored): void {
  try {
    file().write(JSON.stringify(stored))
  } catch (error) {
    console.warn('[session] could not be saved', error)
  }
}

export { loadStored, saveStored }
