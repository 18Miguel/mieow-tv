import { Image } from 'expo-image'
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { type Trickplay, tileAt } from '@/jellyfin/trickplay.ts'
import { theme } from '@/ui/theme.ts'

import { PREVIEW_WIDTH, type Scrub, sheetsToLoad } from './scrub.ts'

interface Props {
  readonly trickplay: Trickplay
  readonly scrub: Scrub
}

export function TrickplayPicture({ trickplay, scrub }: Props) {
  const { tile, columns, rows, sheetUrls } = trickplay
  const { sheet: shown, column, row } = tileAt(trickplay, scrub.target)
  const height = Math.round((PREVIEW_WIDTH * tile.height) / tile.width)
  const transform = [
    { translateX: -column * PREVIEW_WIDTH },
    { translateY: -row * height }
  ]

  return (
    <View style={[styles.picture, { height }]}>
      {sheetsToLoad(shown, scrub.way, sheetUrls.length).map((sheet) => (
        <View
          key={sheet}
          style={[styles.sheet, { transform }, sheet !== shown && styles.ahead]}
        >
          <Sheet
            uri={sheetUrls[sheet]!}
            width={columns * PREVIEW_WIDTH}
            height={rows * height}
          />
        </View>
      ))}
    </View>
  )
}

interface SheetProps {
  readonly uri: string
  readonly width: number
  readonly height: number
}

const Sheet = memo(function Sheet({ uri, width, height }: SheetProps) {
  return <Image source={{ uri }} style={{ width, height }} contentFit="fill" />
})

const styles = StyleSheet.create({
  picture: {
    width: PREVIEW_WIDTH,
    borderRadius: theme.radius,
    backgroundColor: theme.glassOverVideo,
    overflow: 'hidden'
  },
  sheet: { position: 'absolute', top: 0, left: 0 },
  ahead: { opacity: 0 }
})
