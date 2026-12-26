import { View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { Library } from '@/jellyfin/library.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { TitleGrid } from '@/titles/title-grid.tsx'
import { Notice } from '@/ui/notice.tsx'

import type { Shelf } from './shelf.ts'
import { useShelf } from './use-shelf.ts'

const NO_TITLES: readonly MediaItem[] = []

interface Props {
  readonly client: Pick<JellyfinClient, 'titlesIn' | 'posterUrl'>
  readonly library: Library
  readonly shelf: Shelf | undefined
  readonly index: number
  readonly focused: boolean
  readonly height: number
  readonly onShelf: (libraryId: string, shelf: Shelf) => void
}

function LibraryGrid({
  client,
  library,
  shelf,
  index,
  focused,
  height,
  onShelf
}: Props) {
  const strings = useStrings()
  const { problem } = useShelf({ client, library, shelf, index, onShelf })
  return (
    <View>
      <TitleGrid
        client={client}
        titles={shelf?.titles ?? NO_TITLES}
        index={index}
        focused={focused}
        height={height}
        isLoading={!shelf}
        emptyText={strings.emptyLibrary}
      />
      {problem !== null && <Notice text={problem} />}
    </View>
  )
}

export { LibraryGrid }
