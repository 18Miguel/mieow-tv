import { useCallback, useMemo, useState } from 'react'
import { StyleSheet } from 'react-native'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { GRID_GAP, PosterGrid } from '@/shared/ui/poster-grid.tsx'
import type { PosterItem } from '@/shared/ui/poster-row.tsx'
import { SkeletonRow } from '@/shared/ui/skeleton-row.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { COLUMNS } from './grid-columns.ts'
import { posterItem } from './poster-item.ts'

const POSTER = { width: 226, height: 339 }
const CAPTION = { height: 40, marginBottom: 24 }
const CAPTION_HEIGHT = CAPTION.height + CAPTION.marginBottom

interface Props {
  readonly client: Pick<JellyfinClient, 'posterUrl'>
  readonly titles: readonly MediaItem[]
  readonly index: number
  readonly focused: boolean
  readonly height: number
  readonly isLoading: boolean
  readonly emptyText: string
}

function TitleGrid({
  client,
  titles,
  index,
  focused,
  height,
  isLoading,
  emptyText
}: Props) {
  const posterOf = usePosterOf(client)
  const posters = useMemo(() => titles.map(posterOf), [titles, posterOf])
  const current = titles[index]
  const caption = [current?.Name, current?.ProductionYear]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
      <Text style={styles.caption} numberOfLines={1}>
        {titles.length === 0 && !isLoading ? emptyText : caption}
      </Text>
      {isLoading && (
        <SkeletonRow size={POSTER} gap={GRID_GAP} count={COLUMNS} />
      )}
      {posters.length > 0 && (
        <PosterGrid
          size={POSTER}
          columns={COLUMNS}
          height={height}
          posters={posters}
          focusedIndex={index}
          focused={focused}
        />
      )}
    </>
  )
}

function usePosterOf(client: Props['client']) {
  const [made] = useState(() => new WeakMap<MediaItem, PosterItem>())
  return useCallback(
    (title: MediaItem): PosterItem => {
      const known = made.get(title)
      if (known) return known
      const poster = posterItem(title, client.posterUrl(title, POSTER.height))
      made.set(title, poster)
      return poster
    },
    [client, made]
  )
}

const styles = StyleSheet.create({
  caption: { ...CAPTION, color: theme.dim, fontSize: 28 }
})

export { CAPTION_HEIGHT, TitleGrid }
