import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  similarTitleOpens,
  detailsOf,
  seerrTitleOpens,
  videoOpens
} from '@/app/routes.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import type { SeerrTitle } from '@/shared/seerr/seerr-title.ts'
import { titleOf } from '@/shared/seerr/seerr-title.ts'

const film: MediaItem = { Id: 'totoro', Name: 'My Totoro', Type: 'Movie' }
const series: MediaItem = { Id: 'severance', Name: 'Severance', Type: 'Series' }
const episode: MediaItem = {
  Id: 's1e2',
  Name: 'Half Loop',
  Type: 'Episode',
  SeriesId: 'severance',
  SeriesName: 'Severance',
  SeasonId: 's1'
}

const REQUEST = 32
const AVAILABLE = 5
const PARTLY_AVAILABLE = 4

function seerrSeries(status: number, jellyfinMediaId: string | null) {
  return titleOf('series', {
    id: 1,
    name: 'Severance',
    mediaInfo: { status, jellyfinMediaId }
  })
}

const isRequestOf = (title: SeerrTitle) => ({ kind: 'request', title })

test('a film and a series open their own details', () => {
  assert.deepEqual(detailsOf(film), { kind: 'film', title: film })
  assert.deepEqual(detailsOf(series), { kind: 'series', title: series })
})

test('an episode opens its series, with the focus on that episode', () => {
  const { screen, places } = videoOpens(episode)
  assert.equal(screen.kind, 'series')
  assert.equal(screen.kind === 'series' && screen.title.Id, 'severance')
  assert.equal(places?.['s1']?.key, 's1e2')
})

test('a film on Home opens its details from the top', () => {
  assert.deepEqual(videoOpens(film), {
    screen: { kind: 'film', title: film },
    places: undefined
  })
})

test('a Seerr title in the library opens its details', () => {
  const screen = seerrTitleOpens(seerrSeries(AVAILABLE, 'severance'), REQUEST)
  assert.equal(screen.kind, 'series')
  assert.equal(screen.kind === 'series' && screen.title.Id, 'severance')
})

test('a Seerr title that can still be requested opens its request', () => {
  const missing = seerrSeries(2, null)
  const partly = seerrSeries(PARTLY_AVAILABLE, 'severance')
  assert.deepEqual(seerrTitleOpens(missing, REQUEST), isRequestOf(missing))
  assert.deepEqual(seerrTitleOpens(partly, REQUEST), isRequestOf(partly))
})

test('without access to Seerr, its titles open their request', () => {
  const owned = seerrSeries(AVAILABLE, 'severance')
  assert.deepEqual(seerrTitleOpens(owned, null), isRequestOf(owned))
})

test('a film chosen in the player plays at once, and a series shows its episodes', () => {
  assert.deepEqual(similarTitleOpens(film), { kind: 'player', item: film })
  assert.deepEqual(similarTitleOpens(series), { kind: 'series', title: series })
})
