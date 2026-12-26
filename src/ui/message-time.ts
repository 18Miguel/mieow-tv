const FIRST_LOOK_MS = 2000
const PER_LETTER_MS = 60
const SHORTEST_MS = 3000
const LONGEST_MS = 12_000

function messageTime(text: string): number {
  const time = FIRST_LOOK_MS + text.length * PER_LETTER_MS
  return Math.min(LONGEST_MS, Math.max(SHORTEST_MS, time))
}

export { messageTime }
