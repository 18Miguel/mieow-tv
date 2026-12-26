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

  serverUnreachable: 'Could not reach the server.',
  serverError: (status: number) => `The server answered with error ${status}.`,
  cannotPlay: 'The server cannot play this video.',
  cannotPlayBecause: (reason: string) =>
    `The server cannot play this video (${reason}).`,
  cannotConvert: 'The server cannot convert this video for the TV.',
  unexpected: (detail: string) => `Something unexpected went wrong (${detail}).`
}

export type Strings = typeof english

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

  serverUnreachable: 'Não foi possível contactar o servidor.',
  serverError: (status) => `O servidor respondeu com o erro ${status}.`,
  cannotPlay: 'O servidor não consegue reproduzir este vídeo.',
  cannotPlayBecause: (reason) =>
    `O servidor não consegue reproduzir este vídeo (${reason}).`,
  cannotConvert: 'O servidor não consegue converter este vídeo para a TV.',
  unexpected: (detail) => `Ocorreu um problema inesperado (${detail}).`
}

export const STRINGS: Readonly<Record<Language, Strings>> = {
  'en-GB': english,
  'pt-PT': portuguese
}
