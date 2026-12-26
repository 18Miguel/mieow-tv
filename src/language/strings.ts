import type { Language } from './language.ts'

const english = {
  loading: 'Loading…',
  connecting: 'Connecting…',

  yourServer: 'Your Jellyfin server',
  enterCode: 'In Jellyfin, open your profile, then Quick Connect, and enter',
  quickConnectOff: 'Quick Connect is turned off on this server.',
  codeExpired: 'The code expired. Try again.',

  latestFilms: 'Latest films',
  noFilms: 'No films on this server yet.',
  filmsNotLoaded: 'Could not load your films.',

  audioTracks: 'Audio Tracks',
  subtitles: 'Subtitles',
  off: 'Off',
  track: (index: number) => `Track ${index}`,
  playbackFailed: 'Playback failed.',
  playbackFailedBecause: (detail: string) => `Playback failed (${detail}).`,
  subtitlesFailed: 'Subtitles failed.',

  file: 'File',
  video: 'Video',
  audio: 'Audio',
  playback: 'Playback',
  sentToTv: 'Sent to the TV',
  bits: (count: number) => `${count} bits`,
  channels: (count: number) => `${count} channels`,
  playedAsItIs: 'Played as it is',
  convertedByServer: 'Converted by the server',
  reasons: 'Reasons',
  position: 'Position',
  bufferedTo: (time: string) => `buffered to ${time}`,
  converting: 'Converting',
  converted: (percent: string) => `${percent}% done`,
  playFromBeginning: 'Play from beginning',
  conversionReasons: {
    ContainerNotSupported: 'The container is not supported',
    VideoCodecNotSupported: 'The video codec is not supported',
    AudioCodecNotSupported: 'The audio codec is not supported',
    SubtitleCodecNotSupported: 'The subtitles must be drawn into the picture',
    AudioIsExternal: 'The audio is in a separate file',
    SecondaryAudioNotSupported: 'Only the first audio track is supported',
    StreamCountExceedsLimit: 'The file has too many tracks',
    VideoProfileNotSupported: 'The video profile is not supported',
    VideoRangeTypeNotSupported: 'The HDR format is not supported',
    VideoCodecTagNotSupported: 'The video codec tag is not supported',
    VideoLevelNotSupported: 'The video level is not supported',
    VideoResolutionNotSupported: 'The resolution is not supported',
    VideoBitDepthNotSupported: 'The video bit depth is not supported',
    VideoFramerateNotSupported: 'The frame rate is not supported',
    RefFramesNotSupported: 'The video has too many reference frames',
    AnamorphicVideoNotSupported: 'Anamorphic video is not supported',
    InterlacedVideoNotSupported: 'Interlaced video is not supported',
    AudioChannelsNotSupported: 'The number of audio channels is not supported',
    AudioProfileNotSupported: 'The audio profile is not supported',
    AudioSampleRateNotSupported: 'The audio sample rate is not supported',
    AudioBitDepthNotSupported: 'The audio bit depth is not supported',
    ContainerBitrateExceedsLimit: 'The bitrate is above the limit',
    VideoBitrateNotSupported: 'The video bitrate is not supported',
    AudioBitrateNotSupported: 'The audio bitrate is not supported',
    UnknownVideoStreamInfo: 'The video details are unknown',
    UnknownAudioStreamInfo: 'The audio details are unknown',
    DirectPlayError: 'The file could not be played as it is'
  },

  serverUnreachable: 'Could not reach the server.',
  serverError: (status: number) => `The server answered with error ${status}.`,
  cannotPlay: 'The server cannot play this video.',
  cannotPlayBecause: (reason: string) =>
    `The server cannot play this video (${reason}).`,
  cannotConvert: 'The server cannot convert this video for the TV.',
  unexpected: (detail: string) => `Something unexpected went wrong (${detail}).`
}

type Strings = typeof english

const portuguese: Strings = {
  loading: 'A carregar…',
  connecting: 'A ligar…',

  yourServer: 'O seu servidor Jellyfin',
  enterCode:
    'No Jellyfin, abra o seu perfil, depois Ligação rápida, e introduza',
  quickConnectOff: 'A Ligação rápida está desativada neste servidor.',
  codeExpired: 'O código expirou. Tente novamente.',

  latestFilms: 'Filmes mais recentes',
  noFilms: 'Ainda não há filmes neste servidor.',
  filmsNotLoaded: 'Não foi possível carregar os seus filmes.',

  audioTracks: 'Faixas de áudio',
  subtitles: 'Legendas',
  off: 'Desligadas',
  track: (index) => `Faixa ${index}`,
  playbackFailed: 'A reprodução falhou.',
  playbackFailedBecause: (detail) => `A reprodução falhou (${detail}).`,
  subtitlesFailed: 'As legendas falharam.',

  file: 'Ficheiro',
  video: 'Vídeo',
  audio: 'Áudio',
  playback: 'Reprodução',
  sentToTv: 'Enviado para a TV',
  bits: (count) => `${count} bits`,
  channels: (count) => `${count} canais`,
  playedAsItIs: 'Reproduzido tal como está',
  convertedByServer: 'Convertido pelo servidor',
  reasons: 'Motivos',
  position: 'Posição',
  bufferedTo: (time) => `carregado até ${time}`,
  converting: 'Conversão',
  converted: (percent) => `${percent}% concluído`,
  playFromBeginning: 'Reproduzir do início',
  conversionReasons: {
    ContainerNotSupported: 'O contentor não é suportado',
    VideoCodecNotSupported: 'O codec de vídeo não é suportado',
    AudioCodecNotSupported: 'O codec de áudio não é suportado',
    SubtitleCodecNotSupported: 'As legendas têm de ser desenhadas na imagem',
    AudioIsExternal: 'O áudio está num ficheiro separado',
    SecondaryAudioNotSupported: 'Só a primeira faixa de áudio é suportada',
    StreamCountExceedsLimit: 'O ficheiro tem demasiadas faixas',
    VideoProfileNotSupported: 'O perfil de vídeo não é suportado',
    VideoRangeTypeNotSupported: 'O formato HDR não é suportado',
    VideoCodecTagNotSupported: 'A etiqueta do codec de vídeo não é suportada',
    VideoLevelNotSupported: 'O nível de vídeo não é suportado',
    VideoResolutionNotSupported: 'A resolução não é suportada',
    VideoBitDepthNotSupported: 'A profundidade de bits não é suportada',
    VideoFramerateNotSupported:
      'O número de fotogramas por segundo não é suportado',
    RefFramesNotSupported: 'O vídeo tem demasiados fotogramas de referência',
    AnamorphicVideoNotSupported: 'O vídeo anamórfico não é suportado',
    InterlacedVideoNotSupported: 'O vídeo entrelaçado não é suportado',
    AudioChannelsNotSupported: 'O número de canais de áudio não é suportado',
    AudioProfileNotSupported: 'O perfil de áudio não é suportado',
    AudioSampleRateNotSupported:
      'A frequência de amostragem do áudio não é suportada',
    AudioBitDepthNotSupported:
      'A profundidade de bits do áudio não é suportada',
    ContainerBitrateExceedsLimit: 'O débito está acima do limite',
    VideoBitrateNotSupported: 'O débito do vídeo não é suportado',
    AudioBitrateNotSupported: 'O débito do áudio não é suportado',
    UnknownVideoStreamInfo: 'Os detalhes do vídeo são desconhecidos',
    UnknownAudioStreamInfo: 'Os detalhes do áudio são desconhecidos',
    DirectPlayError: 'Não foi possível reproduzir o ficheiro tal como está'
  },

  serverUnreachable: 'Não foi possível contactar o servidor.',
  serverError: (status) => `O servidor respondeu com o erro ${status}.`,
  cannotPlay: 'O servidor não consegue reproduzir este vídeo.',
  cannotPlayBecause: (reason) =>
    `O servidor não consegue reproduzir este vídeo (${reason}).`,
  cannotConvert: 'O servidor não consegue converter este vídeo para a TV.',
  unexpected: (detail) => `Ocorreu um problema inesperado (${detail}).`
}

const STRINGS: Readonly<Record<Language, Strings>> = {
  'en-GB': english,
  'pt-PT': portuguese
}

export { STRINGS, type Strings }
