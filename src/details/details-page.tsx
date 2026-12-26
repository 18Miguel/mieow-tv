import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { Notice } from '@/ui/notice.tsx'

import { BACKDROP_HEIGHT, Backdrop } from './backdrop.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'backdropUrl'>
  readonly title: MediaItem
  readonly dimmed?: boolean
  readonly problem: string | null
  readonly children: ReactNode
}

function DetailsPage({
  client,
  title,
  dimmed = false,
  problem,
  children
}: Props) {
  return (
    <View style={styles.page}>
      <Backdrop
        url={client.backdropUrl(title, BACKDROP_HEIGHT)}
        dimmed={dimmed}
      />
      {children}
      {problem !== null && <Notice text={problem} />}
    </View>
  )
}

const styles = StyleSheet.create({ page: { flex: 1, overflow: 'hidden' } })

export { DetailsPage }
