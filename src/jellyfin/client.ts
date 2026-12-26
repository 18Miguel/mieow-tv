import { deviceProfile } from './device-profile.ts'
import type { Quality } from './quality.ts'
import type {
  MediaItem,
  MediaSegment,
  Person,
  PlaybackInfo,
  QuickConnect,
  Session,
  TranscodingInfo
} from './types.ts'

const APP_VERSION = '0.1.0'
const TIMEOUT_MS = 15_000
const SUBTITLES_TIMEOUT_MS = 120_000
const NO_SUBTITLES = -1

type Method = 'GET' | 'POST' | 'DELETE'

interface StreamRequest {
  readonly sourceId: string
  readonly audioIndex: number | undefined
  readonly burnIndex: number | undefined
  readonly quality: Quality | null
}

function normalizeServer(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`
}

function authorization(deviceId: string, token?: string): string {
  const fields = [
    'Client="MiEOW TV"',
    'Device="Samsung TV"',
    `DeviceId="${deviceId}"`,
    `Version="${APP_VERSION}"`
  ]
  if (token) fields.push(`Token="${token}"`)
  return `MediaBrowser ${fields.join(', ')}`
}

class JellyfinError extends Error {
  readonly status: number

  constructor(status: number, path: string) {
    super(`The server answered ${status} for ${path}`)
    this.name = 'JellyfinError'
    this.status = status
  }
}

class ServerUnreachableError extends Error {
  constructor(cause: unknown) {
    super(`The server did not answer: ${String(cause)}`)
    this.name = 'ServerUnreachableError'
  }
}

function unreachable(cause: unknown): never {
  throw new ServerUnreachableError(cause)
}

class JellyfinClient {
  readonly server: string
  readonly deviceId: string
  readonly session: Session | null
  private saved: Promise<void> = Promise.resolve()

  constructor(
    server: string,
    deviceId: string,
    session: Session | null = null
  ) {
    this.server = server
    this.deviceId = deviceId
    this.session = session
  }

  private async request(
    method: Method,
    path: string,
    body?: unknown,
    timeoutMs = TIMEOUT_MS
  ): Promise<Response> {
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), timeoutMs)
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

  private async json<T>(
    method: Method,
    path: string,
    body?: unknown,
    timeoutMs?: number
  ): Promise<T> {
    return (
      await this.request(method, path, body, timeoutMs)
    ).json() as Promise<T>
  }

  private save(method: Method, path: string, body?: unknown): Promise<unknown> {
    const saving = this.request(method, path, body)
    this.saved = Promise.allSettled([this.saved, saving]).then(() => {})
    return saving
  }

  private async readSaved<T>(path: string): Promise<T> {
    await this.saved
    return this.json('GET', path)
  }

  async serverVersion(): Promise<string | null> {
    const info = await this.json<{ readonly Version?: string }>(
      'GET',
      '/System/Info/Public'
    )
    return info.Version ?? null
  }

  private signedIn(): Session {
    if (this.session === null) throw new Error('Not signed in')
    return this.session
  }

  startQuickConnect(): Promise<QuickConnect> {
    return this.json('POST', '/QuickConnect/Initiate')
  }

  async finishQuickConnect(secret: string): Promise<Session | null> {
    const state = await this.json<QuickConnect>(
      'GET',
      `/QuickConnect/Connect?secret=${encodeURIComponent(secret)}`
    )
    if (!state.Authenticated) return null
    const result = await this.json<{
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
      userId: this.signedIn().userId,
      includeItemTypes: 'Movie',
      recursive: 'true',
      sortBy: 'DateCreated',
      sortOrder: 'Descending',
      limit: String(limit)
    })
    const result = await this.readSaved<{ Items?: MediaItem[] }>(
      `/Items?${query.toString()}`
    )
    return result.Items ?? []
  }

  item(itemId: string): Promise<MediaItem> {
    const { userId } = this.signedIn()
    return this.readSaved(`/Items/${itemId}?userId=${userId}`)
  }

  async setFavourite(itemId: string, isFavourite: boolean): Promise<void> {
    const { userId } = this.signedIn()
    await this.save(
      isFavourite ? 'POST' : 'DELETE',
      `/UserFavoriteItems/${itemId}?userId=${userId}`
    )
  }

  async similarTitles(itemId: string, limit: number): Promise<MediaItem[]> {
    const { userId } = this.signedIn()
    const { Items = [] } = await this.json<{ Items?: MediaItem[] }>(
      'GET',
      `/Items/${itemId}/Similar?userId=${userId}&limit=${limit}`
    )
    return [
      ...Items.filter(({ UserData }) => !UserData?.Played),
      ...Items.filter(({ UserData }) => UserData?.Played)
    ]
  }

  async mediaSegments(itemId: string): Promise<readonly MediaSegment[]> {
    this.signedIn()
    const { Items = [] } = await this.json<{ Items?: MediaSegment[] }>(
      'GET',
      `/MediaSegments/${itemId}`
    )
    return Items
  }

  trickplaySheetUrl(
    itemId: string,
    sourceId: string,
    width: number,
    sheet: number
  ): string {
    const query = new URLSearchParams({
      MediaSourceId: sourceId,
      ApiKey: this.signedIn().token
    })
    return `${this.server}/Videos/${itemId}/Trickplay/${width}/${sheet}.jpg?${query.toString()}`
  }

  posterUrl(item: MediaItem, height: number): string | null {
    const tag = item.ImageTags?.Primary
    if (!tag) return null
    return `${this.server}/Items/${item.Id}/Images/Primary?fillHeight=${height}&quality=90&tag=${tag}`
  }

  portraitUrl(
    { Id, PrimaryImageTag }: Pick<Person, 'Id' | 'PrimaryImageTag'>,
    height: number
  ): string | null {
    if (!PrimaryImageTag) return null
    return `${this.server}/Items/${Id}/Images/Primary?fillHeight=${height}&quality=90&tag=${PrimaryImageTag}`
  }

  logoUrl(
    { Id, ImageTags }: Pick<MediaItem, 'Id' | 'ImageTags'>,
    height: number
  ): string | null {
    const tag = ImageTags?.Logo
    if (!tag) return null
    return `${this.server}/Items/${Id}/Images/Logo?fillHeight=${height}&quality=90&tag=${tag}`
  }

  backdropUrl(
    item: Pick<MediaItem, 'Id' | 'BackdropImageTags'>,
    height: number
  ): string | null {
    const tag = item.BackdropImageTags?.[0]
    if (!tag) return null
    return `${this.server}/Items/${item.Id}/Images/Backdrop/0?fillHeight=${height}&quality=90&tag=${tag}`
  }

  landscapeUrl(
    item: Pick<MediaItem, 'Id' | 'ImageTags' | 'BackdropImageTags'>,
    height: number
  ): string | null {
    const tag = item.ImageTags?.Thumb
    if (!tag) return this.backdropUrl(item, height)
    return `${this.server}/Items/${item.Id}/Images/Thumb?fillHeight=${height}&quality=90&tag=${tag}`
  }

  playbackInfo(itemId: string, stream?: StreamRequest): Promise<PlaybackInfo> {
    const { userId } = this.signedIn()
    const profile = deviceProfile(stream?.quality ?? null)
    return this.json('POST', `/Items/${itemId}/PlaybackInfo?userId=${userId}`, {
      UserId: userId,
      DeviceProfile: profile,
      MaxStreamingBitrate: profile.MaxStreamingBitrate,
      EnableDirectPlay: stream?.burnIndex === undefined,
      EnableDirectStream: stream?.burnIndex === undefined,
      EnableTranscoding: true,
      AutoOpenLiveStream: true,
      ...(stream && {
        MediaSourceId: stream.sourceId,
        AudioStreamIndex: stream.audioIndex,
        SubtitleStreamIndex: stream.burnIndex ?? NO_SUBTITLES
      })
    })
  }

  async transcoding(): Promise<TranscodingInfo | null> {
    const query = new URLSearchParams({ deviceId: this.deviceId })
    const sessions = await this.json<
      readonly { readonly TranscodingInfo?: TranscodingInfo | null }[]
    >('GET', `/Sessions?${query.toString()}`)
    return (
      sessions.find(({ TranscodingInfo: info }) => info)?.TranscodingInfo ??
      null
    )
  }

  async subtitleEvents(
    itemId: string,
    sourceId: string,
    index: number
  ): Promise<unknown> {
    return this.json(
      'GET',
      `/Videos/${itemId}/${sourceId}/Subtitles/${index}/0/Stream.js`,
      undefined,
      SUBTITLES_TIMEOUT_MS
    )
  }

  async report(
    event: 'start' | 'progress' | 'stop',
    body: Record<string, unknown>
  ): Promise<void> {
    const path = { start: '', progress: '/Progress', stop: '/Stopped' }[event]
    await this.save('POST', `/Sessions/Playing${path}`, body)
  }
}

export {
  APP_VERSION,
  NO_SUBTITLES,
  normalizeServer,
  JellyfinError,
  ServerUnreachableError,
  JellyfinClient,
  type StreamRequest
}
