import { useCallback } from 'react'
import { Platform, useWindowDimensions } from 'react-native'

import { APP_VERSION, type JellyfinClient } from '@/shared/jellyfin/client.ts'
import { useOptional } from '@/shared/use-optional.ts'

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
  const server = useOptional(
    useCallback(() => client.serverVersion(), [client]),
    null,
    '[player] no server version'
  )

  return { tv: TV.Model, tizen: TV.Release, canvas, server, app: APP_VERSION }
}

export { useEnvironment }
