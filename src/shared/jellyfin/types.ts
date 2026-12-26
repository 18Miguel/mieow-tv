interface Session {
  readonly server: string
  readonly token: string
  readonly userId: string
  readonly userName: string
}

interface Person {
  readonly Id: string
  readonly Name: string
  readonly Role?: string
  readonly Type?: string
  readonly PrimaryImageTag?: string
}

interface MediaItem {
  readonly Id: string
  readonly Name: string
  readonly Type?: string
  readonly Overview?: string
  readonly ProductionYear?: number
  readonly RunTimeTicks?: number
  readonly PremiereDate?: string
  readonly LocationType?: string
  readonly CollectionType?: string
  readonly SeriesId?: string
  readonly SeriesName?: string
  readonly ParentBackdropItemId?: string
  readonly ParentBackdropImageTags?: readonly string[]
  readonly ParentLogoItemId?: string
  readonly ParentLogoImageTag?: string
  readonly SeasonId?: string
  readonly IndexNumber?: number
  readonly ParentIndexNumber?: number
  readonly People?: readonly Person[]
  readonly LocalTrailerCount?: number
  readonly MediaSources?: readonly MediaSource[]
  readonly BackdropImageTags?: readonly string[]
  readonly OfficialRating?: string
  readonly CommunityRating?: number
  readonly Genres?: readonly string[]
  readonly ImageTags?: {
    readonly Primary?: string
    readonly Thumb?: string
    readonly Logo?: string
  }
  readonly UserData?: {
    readonly PlaybackPositionTicks?: number
    readonly Played?: boolean
    readonly UnplayedItemCount?: number
    readonly IsFavorite?: boolean
  }
  readonly Trickplay?: Readonly<
    Record<string, Readonly<Record<string, TrickplayInfo>>>
  >
}

interface TrickplayInfo {
  readonly Width: number
  readonly Height: number
  readonly TileWidth: number
  readonly TileHeight: number
  readonly ThumbnailCount: number
  readonly Interval: number
}

interface MediaSegment {
  readonly Type: string
  readonly StartTicks: number
  readonly EndTicks: number
}

interface MediaStream {
  readonly Index: number
  readonly Type: string
  readonly Codec?: string
  readonly DisplayTitle?: string
  readonly Language?: string
  readonly IsTextSubtitleStream?: boolean
  readonly IsExternal?: boolean
  readonly Width?: number
  readonly Height?: number
  readonly Profile?: string
  readonly Level?: number
  readonly AspectRatio?: string
  readonly PixelFormat?: string
  readonly ColorPrimaries?: string
  readonly ColorTransfer?: string
  readonly ColorSpace?: string
  readonly RefFrames?: number
  readonly BitRate?: number
  readonly BitDepth?: number
  readonly ReferenceFrameRate?: number
  readonly VideoRangeType?: string
  readonly Channels?: number
  readonly ChannelLayout?: string
  readonly SampleRate?: number
}

interface MediaSource {
  readonly Id: string
  readonly Name?: string
  readonly RunTimeTicks?: number
  readonly Container?: string
  readonly Size?: number
  readonly Bitrate?: number
  readonly SupportsDirectPlay?: boolean
  readonly TranscodingUrl?: string
  readonly DefaultAudioStreamIndex?: number
  readonly DefaultSubtitleStreamIndex?: number
  readonly MediaStreams?: readonly MediaStream[]
}

interface PlaybackInfo {
  readonly PlaySessionId?: string
  readonly ErrorCode?: string
  readonly MediaSources?: readonly MediaSource[]
}

interface TranscodingInfo {
  readonly Container?: string
  readonly IsVideoDirect?: boolean
  readonly IsAudioDirect?: boolean
  readonly VideoCodec?: string
  readonly AudioCodec?: string
  readonly AudioChannels?: number
  readonly Width?: number
  readonly Height?: number
  readonly Bitrate?: number
  readonly CompletionPercentage?: number
  readonly Framerate?: number
  readonly HardwareAccelerationType?: string
}

interface QuickConnect {
  readonly Code: string
  readonly Secret: string
  readonly Authenticated?: boolean
}

export type {
  Session,
  MediaItem,
  Person,
  TrickplayInfo,
  MediaSegment,
  MediaStream,
  MediaSource,
  PlaybackInfo,
  TranscodingInfo,
  QuickConnect
}
