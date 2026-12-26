import { deviceProfile } from './device-profile.ts'
import type { Library } from './library.ts'
import { type Listing, listingQuery } from './listing.ts'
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
const LATEST_SHOWN = '30'
const STARTED_SHOWN = '20'
const FOUND_SHOWN = '30'
const HOME_FIELDS = 'Overview,Genres'

type WithBackdrop = Pick<
  MediaItem,
  | 'Id'
  | 'BackdropImageTags'
  | 'ParentBackdropItemId'
  | 'ParentBackdropImageTags'
>

type Method = 'GET' | 'POST' | 'DELETE'

interface ItemsPage {
  readonly items: readonly MediaItem[]
  readonly total: number
}

interface TitlesRange {
  readonly start: number
  readonly limit: number
}

interface TracksRequest {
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
  private savesSettled: Promise<void> = Promise.resolve()

  constructor(
    server: string,
    deviceId: string,
    session: Session | null = null
  ) {
    this.server = server
    this.deviceId = deviceId
    this.session = session
  }

  async send(
    method: Method,
    path: string,
    body?: unknown,
    timeoutMs = TIMEOUT_MS
  ): Promise<Response> {
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), timeoutMs)
    try {
      return await fetch(this.server + path, {
        method,
        signal: abort.signal,
        headers: {
          Accept: 'application/json',
          Authorization: authorization(this.deviceId, this.session?.token),
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' })
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      }).catch(unreachable)
    } finally {
      clearTimeout(timer)
    }
  }

  private async request(
    method: Method,
    path: string,
    body?: unknown,
    timeoutMs?: number
  ): Promise<Response> {
    const response = await this.send(method, path, body, timeoutMs)
    if (!response.ok)
      throw new JellyfinError(response.status, path.split('?')[0]!)
    return response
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
    this.savesSettled = Promise.allSettled([this.savesSettled, saving]).then(
      () => {}
    )
    return saving
  }

  private async readSaved<T>(path: string): Promise<T> {
    await this.savesSettled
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

  async signOut(): Promise<void> {
    this.signedIn()
    await this.savesSettled
    await this.request('POST', '/Sessions/Logout')
  }

  private async items(
    path: string,
    query: Readonly<Record<string, string>>
  ): Promise<readonly MediaItem[]> {
    return (await this.itemsPage(path, query)).items
  }

  private async itemsPage(
    path: string,
    query: Readonly<Record<string, string>>
  ): Promise<ItemsPage> {
    const parameters = new URLSearchParams({
      userId: this.signedIn().userId,
      ...query
    })
    const { Items = [], TotalRecordCount = Items.length } =
      await this.readSaved<{ Items?: MediaItem[]; TotalRecordCount?: number }>(
        `${path}?${parameters.toString()}`
      )
    return { items: Items, total: TotalRecordCount }
  }

  libraries(): Promise<readonly MediaItem[]> {
    return this.items('/UserViews', {})
  }

  titlesIn(
    listing: Listing,
    { start, limit }: TitlesRange
  ): Promise<ItemsPage> {
    return this.itemsPage('/Items', {
      ...listingQuery(listing),
      startIndex: String(start),
      limit: String(limit)
    })
  }

  async genresIn({
    id,
    holds
  }: Pick<Library, 'id' | 'holds'>): Promise<readonly string[]> {
    const genres = await this.items('/Genres', {
      parentId: id,
      includeItemTypes: holds,
      sortBy: 'SortName'
    })
    return genres.map(({ Name }) => Name)
  }

  continueWatching(): Promise<readonly MediaItem[]> {
    return this.items('/UserItems/Resume', {
      mediaTypes: 'Video',
      limit: STARTED_SHOWN,
      fields: HOME_FIELDS
    })
  }

  nextEpisodes(): Promise<readonly MediaItem[]> {
    return this.items('/Shows/NextUp', {
      enableResumable: 'false',
      limit: STARTED_SHOWN,
      fields: HOME_FIELDS
    })
  }

  latestMovies(): Promise<readonly MediaItem[]> {
    return this.latest('Movie', 'DateCreated')
  }

  latestSeries(): Promise<readonly MediaItem[]> {
    return this.latest('Series', 'DateLastContentAdded')
  }

  private latest(
    includeItemTypes: string,
    sortBy: string
  ): Promise<readonly MediaItem[]> {
    return this.items('/Items', {
      includeItemTypes,
      recursive: 'true',
      sortBy,
      sortOrder: 'Descending',
      limit: LATEST_SHOWN,
      fields: HOME_FIELDS
    })
  }

  titlesMatching(
    searchTerm: string,
    holds: Library['holds']
  ): Promise<readonly MediaItem[]> {
    return this.items('/Items', {
      searchTerm,
      includeItemTypes: holds,
      recursive: 'true',
      limit: FOUND_SHOWN
    })
  }

  titlesWith(personId: string): Promise<readonly MediaItem[]> {
    return this.items('/Items', {
      personIds: personId,
      includeItemTypes: 'Movie,Series',
      recursive: 'true',
      sortBy: 'PremiereDate',
      sortOrder: 'Descending'
    })
  }

  async titlesById(ids: readonly string[]): Promise<readonly MediaItem[]> {
    if (ids.length === 0) return []
    const titles = await this.items('/Items', { ids: ids.join(',') })
    return ids.flatMap((id) => titles.filter(({ Id }) => Id === id))
  }

  async nextUp(seriesId: string): Promise<MediaItem | null> {
    const [next] = await this.items('/Shows/NextUp', { seriesId, limit: '1' })
    return next ?? null
  }

  seasons(seriesId: string): Promise<readonly MediaItem[]> {
    return this.items(`/Shows/${seriesId}/Seasons`, {})
  }

  episodes(seriesId: string): Promise<readonly MediaItem[]> {
    return this.items(`/Shows/${seriesId}/Episodes`, {})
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

  async setWatched(itemId: string, isWatched: boolean): Promise<void> {
    const { userId } = this.signedIn()
    await this.save(
      isWatched ? 'POST' : 'DELETE',
      `/UserPlayedItems/${itemId}?userId=${userId}`
    )
  }

  localTrailers(itemId: string): Promise<readonly MediaItem[]> {
    const { userId } = this.signedIn()
    return this.json('GET', `/Items/${itemId}/LocalTrailers?userId=${userId}`)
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

  async mediaSegments(sourceId: string): Promise<readonly MediaSegment[]> {
    this.signedIn()
    const { Items = [] } = await this.json<{ Items?: MediaSegment[] }>(
      'GET',
      `/MediaSegments/${sourceId}`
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

  private imageUrl(
    itemId: string,
    kind: string,
    tag: string,
    height: number
  ): string {
    return `${this.server}/Items/${itemId}/Images/${kind}?fillHeight=${height}&quality=90&tag=${tag}`
  }

  posterUrl(item: MediaItem, height: number): string | null {
    const tag = item.ImageTags?.Primary
    if (!tag) return null
    return this.imageUrl(item.Id, 'Primary', tag, height)
  }

  portraitUrl(
    { Id, PrimaryImageTag }: Pick<Person, 'Id' | 'PrimaryImageTag'>,
    height: number
  ): string | null {
    if (!PrimaryImageTag) return null
    return this.imageUrl(Id, 'Primary', PrimaryImageTag, height)
  }

  async profilePictureUrl(): Promise<string | null> {
    const { userId } = this.signedIn()
    const { PrimaryImageTag } = await this.json<
      Pick<Person, 'PrimaryImageTag'>
    >('GET', '/Users/Me')
    if (!PrimaryImageTag) return null
    const query = new URLSearchParams({ userId, tag: PrimaryImageTag })
    return `${this.server}/UserImage?${query.toString()}`
  }

  logoUrl(
    {
      Id,
      ImageTags,
      ParentLogoItemId,
      ParentLogoImageTag
    }: Pick<
      MediaItem,
      'Id' | 'ImageTags' | 'ParentLogoItemId' | 'ParentLogoImageTag'
    >,
    height: number
  ): string | null {
    const tag = ImageTags?.Logo
    if (tag) return this.imageUrl(Id, 'Logo', tag, height)
    if (!ParentLogoItemId || !ParentLogoImageTag) return null
    return this.imageUrl(ParentLogoItemId, 'Logo', ParentLogoImageTag, height)
  }

  backdropUrl(item: WithBackdrop, height: number): string | null {
    const tag = item.BackdropImageTags?.[0]
    if (tag) return this.imageUrl(item.Id, 'Backdrop/0', tag, height)
    const parentTag = item.ParentBackdropImageTags?.[0]
    if (!item.ParentBackdropItemId || !parentTag) return null
    return this.imageUrl(
      item.ParentBackdropItemId,
      'Backdrop/0',
      parentTag,
      height
    )
  }

  landscapeUrl(
    item: WithBackdrop & Pick<MediaItem, 'ImageTags'>,
    height: number
  ): string | null {
    const tag = item.ImageTags?.Thumb
    if (!tag) return this.backdropUrl(item, height)
    return this.imageUrl(item.Id, 'Thumb', tag, height)
  }

  playbackInfo(
    itemId: string,
    sourceId?: string,
    tracks?: TracksRequest
  ): Promise<PlaybackInfo> {
    const { userId } = this.signedIn()
    const profile = deviceProfile(tracks?.quality ?? null)
    return this.json('POST', `/Items/${itemId}/PlaybackInfo?userId=${userId}`, {
      UserId: userId,
      DeviceProfile: profile,
      MaxStreamingBitrate: profile.MaxStreamingBitrate,
      EnableDirectPlay: tracks?.burnIndex === undefined,
      EnableDirectStream: tracks?.burnIndex === undefined,
      EnableTranscoding: true,
      AutoOpenLiveStream: true,
      ...(sourceId !== undefined && { MediaSourceId: sourceId }),
      ...(tracks && {
        AudioStreamIndex: tracks.audioIndex,
        SubtitleStreamIndex: tracks.burnIndex ?? NO_SUBTITLES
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
  type TracksRequest
}
