import { useEffect, useState } from 'react'

import { type JellyfinClient, JellyfinError } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'

const FILMS = 'latest-films'
const SERIES = 'latest-series'

interface Titles {
  readonly [FILMS]: readonly MediaItem[]
  readonly [SERIES]: readonly MediaItem[]
}

const NO_TITLES: Titles = { [FILMS]: [], [SERIES]: [] }

function useLatestTitles(
  client: Pick<JellyfinClient, 'latestMovies' | 'latestSeries'>,
  onSignedOut: () => void
) {
  const strings = useStrings()
  const [titles, setTitles] = useState<Titles | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([client.latestMovies(), client.latestSeries()]).then(
      ([films, series]) => {
        if (!active) return
        setTitles({ [FILMS]: films, [SERIES]: series })
        setMessage(films.length + series.length === 0 ? strings.noTitles : '')
      },
      (error: unknown) => {
        if (!active) return
        if (error instanceof JellyfinError && error.status === 401)
          onSignedOut()
        else
          setMessage(
            `${strings.titlesNotLoaded} ${problemText(error, strings)}`
          )
      }
    )
    return () => {
      active = false
    }
  }, [client])

  return {
    titles: titles ?? NO_TITLES,
    message,
    isLoading: titles === null && message === ''
  }
}

export { FILMS, SERIES, useLatestTitles }
