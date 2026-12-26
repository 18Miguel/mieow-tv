import {
  JellyfinError,
  ServerUnreachableError
} from '@/shared/jellyfin/client.ts'
import {
  CannotConvertError,
  CannotPlayError
} from '@/shared/jellyfin/playback.ts'
import { SeerrRefusedError } from '@/shared/seerr/client.ts'

import type { Strings } from './strings.ts'

function problemText(error: unknown, strings: Strings): string {
  if (error instanceof ServerUnreachableError) return strings.serverUnreachable
  if (error instanceof JellyfinError) return strings.serverError(error.status)
  if (error instanceof SeerrRefusedError)
    return strings.requestRefused(error.reason)
  if (error instanceof CannotConvertError) return strings.cannotConvert
  if (error instanceof CannotPlayError) {
    return error.reason === null
      ? strings.cannotPlay
      : strings.cannotPlayBecause(error.reason)
  }
  return strings.unexpected(String(error))
}

export { problemText }
