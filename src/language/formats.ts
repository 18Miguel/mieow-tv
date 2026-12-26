import type { Language } from './language.ts'

interface Formats {
  readonly date: (date: Date) => string
  readonly number: (value: number) => string
  readonly rating: (value: number) => string
  readonly duration: (seconds: number) => string
  readonly fileSize: (bytes: number) => string
  readonly bitrate: (bitsPerSecond: number) => string
}

function formatsFor(language: Language): Formats {
  const dates = new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const numbers = new Intl.NumberFormat(language)
  const oneDecimal = new Intl.NumberFormat(language, {
    maximumFractionDigits: 1
  })
  const ratings = new Intl.NumberFormat(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })
  const scaled = (value: number, large: string, small: string, limit: number) =>
    value >= limit
      ? `${oneDecimal.format(value / limit)} ${large}`
      : `${numbers.format(Math.round((value / limit) * 1000))} ${small}`
  const unit = (name: 'hour' | 'minute') =>
    new Intl.NumberFormat(language, {
      style: 'unit',
      unit: name,
      unitDisplay: 'short'
    })
  const hours = unit('hour')
  const minutes = unit('minute')

  return {
    date: (date) => dates.format(date),
    number: (value) => numbers.format(value),
    rating: (value) => ratings.format(value),
    fileSize: (bytes) => scaled(bytes, 'GB', 'MB', 1_000_000_000),
    bitrate: (bitsPerSecond) =>
      scaled(bitsPerSecond, 'Mbps', 'kbps', 1_000_000),
    duration: (seconds) => {
      const total = Math.round(seconds / 60)
      const h = Math.floor(total / 60)
      const m = total % 60
      if (h === 0) return minutes.format(m)
      return m === 0
        ? hours.format(h)
        : `${hours.format(h)} ${minutes.format(m)}`
    }
  }
}

export { formatsFor, type Formats }
