import { DEVICE_PROFILE } from './device-profile.ts'
import type { MediaItem, PlaybackInfo, QuickConnect, Session } from './types.ts'

const VERSION = '0.1.0'
const TIMEOUT_MS = 15_000
const NO_SUBTITLES = -1

export function normalizeServer(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`
}

function authorization(deviceId: string, token?: string): string {
  const fields = [
    'Client="MiEOW TV"',
    'Device="Samsung TV"',
    `DeviceId="${deviceId}"`,
    `Version="${VERSION}"`
  ]
  if (token) fields.push(`Token="${token}"`)
  return `MediaBrowser ${fields.join(', ')}`
}

export class JellyfinError extends Error {
  readonly status: number

  constructor(status: number, path: string) {
    super(`The server answered ${status} for ${path}`)
    this.name = 'JellyfinError'
    this.status = status
  }
}

export class ServerUnreachableError extends Error {
  constructor(cause: unknown) {
    super(`The server did not answer: ${String(cause)}`)
    this.name = 'ServerUnreachableError'
  }
}

function unreachable(cause: unknown): never {
  throw new ServerUnreachableError(cause)
}

export class JellyfinClient {
  readonly server: string
  readonly deviceId: string
  readonly session: Session | null

  constructor(
    server: string,
    deviceId: string,
    session: Session | null = null
  ) {
    this.server = server
    this.deviceId = deviceId
    this.session = session
  }

  async #request(
    method: 'GET' | 'POST',
    path: string,
    body?: unknown
  ): Promise<Response> {
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)
    try {
      const response = await fetch(this.server + path, {
        method,
        signal: abort.signal,
        headers: {
          Accept: 'application/json',
          Authorization: authorization(this.deviceId, this.session?.token),
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' })
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      }).catch(unreachable)
      if (!response.ok)
        throw new JellyfinError(response.status, path.split('?')[0]!)
      return response
    } finally {
      clearTimeout(timer)
    }
  }

  async #json<T>(
    method: 'GET' | 'POST',
    path: string,
    body?: unknown
  ): Promise<T> {
    return (await this.#request(method, path, body)).json() as Promise<T>
  }

  #signedIn(): Session {
    if (this.session === null) throw new Error('Not signed in')
    return this.session
  }

  startQuickConnect(): Promise<QuickConnect> {
    return this.#json('POST', '/QuickConnect/Initiate')
  }

  async finishQuickConnect(secret: string): Promise<Session | null> {
    const state = await this.#json<QuickConnect>(
      'GET',
      `/QuickConnect/Connect?secret=${encodeURIComponent(secret)}`
    )
    if (!state.Authenticated) return null
    const result = await this.#json<{
      AccessToken: string
      User: { Id: string; Name: string }
    }>('POST', '/Users/AuthenticateWithQuickConnect', { Secret: secret })
    return {
      server: this.server,
      token: result.AccessToken,
      userId: result.User.Id,
      userName: result.User.Name
    }
  }

  async latestMovies(limit = 30): Promise<MediaItem[]> {
    const query = new URLSearchParams({
      userId: this.#signedIn().userId,
      includeItemTypes: 'Movie',
      recursive: 'true',
      sortBy: 'DateCreated',
      sortOrder: 'Descending',
      limit: String(limit)
    })
    const result = await this.#json<{ Items?: MediaItem[] }>(
      'GET',
      `/Items?${query.toString()}`
    )
    return result.Items ?? []
  }

  posterUrl(item: MediaItem, height: number): string | null {
    const tag = item.ImageTags?.Primary
    if (!tag) return null
    return `${this.server}/Items/${item.Id}/Images/Primary?fillHeight=${height}&quality=90&tag=${tag}`
  }

  playbackInfo(
    itemId: string,
    audioIndex?: number,
    burnIndex?: number
  ): Promise<PlaybackInfo> {
    const { userId } = this.#signedIn()
    return this.#json(
      'POST',
      `/Items/${itemId}/PlaybackInfo?userId=${userId}`,
      {
        UserId: userId,
        DeviceProfile: DEVICE_PROFILE,
        MaxStreamingBitrate: DEVICE_PROFILE.MaxStreamingBitrate,
        EnableDirectPlay: burnIndex === undefined,
        EnableDirectStream: burnIndex === undefined,
        EnableTranscoding: true,
        AutoOpenLiveStream: true,
        ...(audioIndex === undefined ? {} : { AudioStreamIndex: audioIndex }),
        SubtitleStreamIndex: burnIndex ?? NO_SUBTITLES
      }
    )
  }

  async subtitleEvents(
    itemId: string,
    sourceId: string,
    index: number
  ): Promise<unknown> {
    return this.#json(
      'GET',
      `/Videos/${itemId}/${sourceId}/Subtitles/${index}/0/Stream.js`
    )
  }

  async report(
    event: 'start' | 'progress' | 'stop',
    body: Record<string, unknown>
  ): Promise<void> {
    const path = { start: '', progress: '/Progress', stop: '/Stopped' }[event]
    await this.#request('POST', `/Sessions/Playing${path}`, body)
  }
}
