import { TICKS_PER_SECOND } from './time.ts'

interface Cue {
  readonly start: number
  readonly end: number
  readonly text: string
}

interface TrackEvents {
  readonly TrackEvents?: readonly {
    readonly StartPositionTicks: number
    readonly EndPositionTicks: number
    readonly Text: string
  }[]
}

function plainText(text: string): string {
  return text
    .replace(/\{\\[^}]*\}/g, '')
    .replace(/\\[Nn]|<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .trim()
}

function parseCues(json: unknown): Cue[] {
  return ((json as TrackEvents).TrackEvents ?? [])
    .map((event) => ({
      start: event.StartPositionTicks / TICKS_PER_SECOND,
      end: event.EndPositionTicks / TICKS_PER_SECOND,
      text: plainText(event.Text)
    }))
    .filter((cue) => cue.text !== '')
}

function textAt(cues: readonly Cue[], seconds: number): string {
  return cues
    .filter((cue) => cue.start <= seconds && seconds < cue.end)
    .map((cue) => cue.text)
    .join('\n')
}

export { parseCues, textAt, type Cue }
