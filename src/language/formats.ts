import type { Language } from './language.ts'

export interface Formats {
  readonly date: (date: Date) => string
  readonly number: (value: number) => string
  readonly duration: (seconds: number) => string
}

export function formatsFor(language: Language): Formats {
  const dates = new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const numbers = new Intl.NumberFormat(language)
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
