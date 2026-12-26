import type { Quality } from './quality.ts'

const NOT_DOLBY_VISION_ONLY = {
  Condition: 'NotEquals',
  Property: 'VideoRangeType',
  Value: 'DOVI',
  IsRequired: false
} as const

const ORIGINAL_PROFILE = {
  Name: 'MiEOW TV (Tizen 9)',
  MaxStreamingBitrate: 120_000_000,
  DirectPlayProfiles: [
    {
      Type: 'Video',
      Container: 'mkv,mp4,m4v,mov,ts,m2ts',
      VideoCodec: 'h264,hevc,av1,vp9',
      AudioCodec: 'aac,ac3,eac3,mp3,opus'
    }
  ],
  TranscodingProfiles: [
    {
      Type: 'Video',
      Context: 'Streaming',
      Protocol: 'hls',
      Container: 'mp4',
      VideoCodec: 'hevc,h264',
      AudioCodec: 'aac,ac3,eac3',
      MaxAudioChannels: '6',
      MinSegments: 1,
      BreakOnNonKeyFrames: true
    }
  ],
  CodecProfiles: [{ Type: 'Video', Conditions: [NOT_DOLBY_VISION_ONLY] }],
  SubtitleProfiles: [
    { Format: 'srt', Method: 'External' },
    { Format: 'subrip', Method: 'External' },
    { Format: 'ass', Method: 'External' },
    { Format: 'ssa', Method: 'External' },
    { Format: 'vtt', Method: 'External' },
    { Format: 'webvtt', Method: 'External' },
    { Format: 'mov_text', Method: 'External' }
  ]
} as const

function atMost(property: 'Width' | 'Height', value: number) {
  return {
    Condition: 'LessThanEqual',
    Property: property,
    Value: String(value),
    IsRequired: false
  } as const
}

function deviceProfile(quality: Quality | null) {
  if (quality === null) return ORIGINAL_PROFILE
  return {
    ...ORIGINAL_PROFILE,
    MaxStreamingBitrate: quality.bitrate,
    CodecProfiles: [
      {
        Type: 'Video',
        Conditions: [
          NOT_DOLBY_VISION_ONLY,
          atMost('Width', quality.width),
          atMost('Height', quality.height)
        ]
      }
    ]
  }
}

export { deviceProfile }
