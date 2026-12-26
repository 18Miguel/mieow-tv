export interface Session {
  readonly server: string
  readonly token: string
  readonly userId: string
  readonly userName: string
}

export interface MediaItem {
  readonly Id: string
  readonly Name: string
  readonly ProductionYear?: number
  readonly RunTimeTicks?: number
  readonly ImageTags?: { readonly Primary?: string }
  readonly UserData?: { readonly PlaybackPositionTicks?: number }
  readonly Trickplay?: Readonly<
    Record<string, Readonly<Record<string, TrickplayInfo>>>
  >
}

export interface TrickplayInfo {
  readonly Width: number
  readonly Height: number
  readonly TileWidth: number
  readonly TileHeight: number
  readonly ThumbnailCount: number
  readonly Interval: number
}

export interface MediaStream {
  readonly Index: number
  readonly Type: string
  readonly Codec?: string
  readonly DisplayTitle?: string
  readonly Language?: string
  readonly IsTextSubtitleStream?: boolean
  readonly Width?: number
  readonly Height?: number
}

export interface MediaSource {
  readonly Id: string
  readonly Container?: string
  readonly SupportsDirectPlay?: boolean
  readonly TranscodingUrl?: string
  readonly DefaultAudioStreamIndex?: number
  readonly DefaultSubtitleStreamIndex?: number
  readonly MediaStreams?: readonly MediaStream[]
}

export interface PlaybackInfo {
  readonly PlaySessionId?: string
  readonly ErrorCode?: string
  readonly MediaSources?: readonly MediaSource[]
}

export interface QuickConnect {
  readonly Code: string
  readonly Secret: string
  readonly Authenticated?: boolean
}
