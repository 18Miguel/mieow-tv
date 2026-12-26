import type { VideoPlayer } from 'expo-video'

import { jumpTarget, settleDelay } from './jumps.ts'

type SeekablePlayer = Pick<VideoPlayer, 'currentTime' | 'duration'>

class Seeking {
  private readonly player: SeekablePlayer
  private readonly onMoved: (seconds: number) => void
  private position = 0
  private resumeAt = 0
  private soughtAt: number | null = null
  private settling: ReturnType<typeof setTimeout> | null = null

  constructor(player: SeekablePlayer, onMoved: (seconds: number) => void) {
    this.player = player
    this.onMoved = onMoved
  }

  get seconds(): number {
    return this.position
  }

  openAt(seconds: number): void {
    this.moveTo(seconds)
  }

  resumeOnceLoaded(): void {
    this.cancel()
    this.resumeAt = this.position
  }

  loaded(): void {
    if (this.resumeAt > 0) this.player.currentTime = this.resumeAt
    this.resumeAt = 0
  }

  follow(seconds: number): void {
    const isSettled = this.resumeAt === 0 && this.settling === null
    if (isSettled) this.moveTo(seconds)
  }

  seekTo(target: number): void {
    this.moveTo(target)
    if (this.resumeAt > 0) this.resumeAt = target
    else this.seekOnceSettled(target)
  }

  jump(by: number): void {
    this.seekTo(jumpTarget(this.position, by, this.player.duration))
  }

  finishAt(end: number | null): void {
    this.cancel()
    this.position = Math.max(this.position, end ?? this.player.duration)
  }

  cancel(): void {
    if (this.settling) clearTimeout(this.settling)
    this.settling = null
  }

  private seekOnceSettled(target: number): void {
    const sinceLastSeek =
      this.soughtAt === null ? null : Date.now() - this.soughtAt
    this.cancel()
    this.settling = setTimeout(() => {
      this.settling = null
      this.soughtAt = Date.now()
      this.player.currentTime = target
    }, settleDelay(sinceLastSeek))
  }

  private moveTo(seconds: number): void {
    this.position = seconds
    this.onMoved(seconds)
  }
}

export { Seeking }
