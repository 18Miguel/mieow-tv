import { useEffect, useState } from 'react'
import { Platform, useWindowDimensions } from 'react-native'

import { APP_VERSION, type JellyfinClient } from '@/shared/jellyfin/client.ts'

import type { StatsFacts } from './stats-columns.ts'

interface TizenConstants {
  readonly Model?: string
  readonly Release?: string
}

const TV = Platform.constants as TizenConstants

function useEnvironment(
  client: Pick<JellyfinClient, 'serverVersion'>
): StatsFacts['environment'] {
  const canvas = useWindowDimensions()
  const [server, setServer] = useState<string | null>(null)

  useEffect(() => {
    let wanted = true
    client.serverVersion().then(
      (version) => {
        if (wanted) setServer(version)
      },
      (error: unknown) => console.warn('[player] no server version', error)
    )
    return () => {
      wanted = false
    }
  }, [client])

  return { tv: TV.Model, tizen: TV.Release, canvas, server, app: APP_VERSION }
}

export { useEnvironment }
