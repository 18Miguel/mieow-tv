import { useState } from 'react'

import { readStored, writeStored } from '@/shared/stored-file.ts'

import { type Settings, settingsFrom } from './settings.ts'

const SETTINGS = 'settings'

function useSettings() {
  const [settings, setSettings] = useState(() =>
    settingsFrom(readStored(SETTINGS))
  )
  const changeSettings = (next: Settings) => {
    writeStored(SETTINGS, next)
    setSettings(next)
  }
  return { settings, changeSettings }
}

export { useSettings }
