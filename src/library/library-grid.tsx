import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Listing } from '@/jellyfin/listing.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { TitleGrid } from '@/titles/title-grid.tsx'
import { Button } from '@/ui/button.tsx'
import { RING } from '@/ui/glass-pill.tsx'
import { Notice } from '@/ui/notice.tsx'

import type { Shelf } from './shelf.ts'
import { useShelf } from './use-shelf.ts'

const NO_TITLES: readonly MediaItem[] = []

interface Props {
  readonly client: Pick<JellyfinClient, 'titlesIn' | 'posterUrl'>
  readonly listing: Listing
  readonly shelf: Shelf | undefined
  readonly index: number
  readonly focused: boolean
  readonly hasNoMatches: boolean
  readonly isClearFocused: boolean
  readonly height: number
  readonly onShelf: (shelf: Shelf) => void
}

function LibraryGrid({
  client,
  listing,
  shelf,
  index,
  focused,
  hasNoMatches,
  isClearFocused,
  height,
  onShelf
}: Props) {
  const strings = useStrings()
  const { problem } = useShelf({ client, listing, shelf, index, onShelf })
  return (
    <View>
      <TitleGrid
        client={client}
        titles={shelf?.titles ?? NO_TITLES}
        index={index}
        focused={focused}
        height={height}
        isLoading={!shelf}
        emptyText={hasNoMatches ? strings.noMatches : strings.emptyLibrary}
      />
      {hasNoMatches && (
        <View style={styles.clear}>
          <Button label={strings.clearFilters} focused={isClearFocused} />
        </View>
      )}
      {problem !== null && <Notice text={problem} />}
    </View>
  )
}

const styles = StyleSheet.create({
  clear: { flexDirection: 'row', marginLeft: -RING }
})

export { LibraryGrid }
