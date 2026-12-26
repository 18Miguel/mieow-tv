import { useEffect, useRef, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { useFocus } from '@/shared/focus/use-focus.ts'

import { GlassBlur } from './glass-blur.tsx'
import { glass, glassAlone, glassEdge } from './glass.ts'
import { Icon } from './icon.tsx'
import {
  MENU_LEFT,
  MENU_PADDING,
  MENU_ROW_HEIGHT,
  MENU_WIDTH,
  firstRowOnOpening,
  firstRowShowing,
  menuRows
} from './menu-size.ts'
import type { Option } from './option.ts'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const SURFACES = { shaded: glass, alone: glassAlone, blurred: glassEdge }
const RADIUS = 32
const ROW_RADIUS = 18
const RING_GAP = 2
const RING_WIDTH = 2
const NONE: readonly string[] = []

interface Props {
  readonly layer: string
  readonly look?: keyof typeof SURFACES
  readonly opens?: 'above' | 'below'
  readonly options: readonly Option[]
  readonly ticked?: readonly string[]
  readonly onChoose: (key: string) => void
}

function OptionMenu({
  layer,
  look = 'shaded',
  opens = 'above',
  options,
  ticked = NONE,
  onChoose
}: Props) {
  const list = useRef<FlatList<Option>>(null)
  const { focused, isFocused } = useFocus({
    group: {
      kind: 'column',
      name: layer,
      children: options.map(({ key }) => key)
    },
    layer,
    onSelect: ({ item }) => onChoose(item)
  })
  const rows = menuRows(options.length)
  const focusedRow = focused?.index ?? 0
  const [openedAt] = useState(() =>
    firstRowOnOpening(focusedRow, options.length)
  )
  const [lastFirstRow, setLastFirstRow] = useState(openedAt)
  const firstRow = firstRowShowing(focusedRow, lastFirstRow, options.length)
  if (firstRow !== lastFirstRow) setLastFirstRow(firstRow)

  useEffect(() => {
    list.current?.scrollToOffset({
      offset: firstRow * MENU_ROW_HEIGHT,
      animated: false
    })
  }, [firstRow])

  return (
    <View style={[styles.menu, styles[opens], SURFACES[look]]}>
      {look === 'blurred' && <GlassBlur radius={RADIUS} />}
      <FlatList
        ref={list}
        style={{ height: rows * MENU_ROW_HEIGHT }}
        data={options}
        extraData={isFocused}
        initialScrollIndex={openedAt}
        keyExtractor={({ key }) => key}
        getItemLayout={(_, index) => ({
          length: MENU_ROW_HEIGHT,
          offset: MENU_ROW_HEIGHT * index,
          index
        })}
        showsVerticalScrollIndicator={false}
        renderItem={({ item: { key, label, isOff = false } }) => {
          const color = labelColor(isFocused(layer, key), isOff)
          return (
            <View
              style={[styles.ring, isFocused(layer, key) && styles.focusedRing]}
            >
              <View
                style={[styles.row, isFocused(layer, key) && styles.focusedRow]}
              >
                <Text style={[styles.label, { color }]} numberOfLines={2}>
                  {label}
                </Text>
                {ticked.includes(key) && (
                  <Icon name="tick" size={30} color={color} />
                )}
              </View>
            </View>
          )
        }}
      />
    </View>
  )
}

function labelColor(focused: boolean, isOff: boolean): string {
  if (focused) return isOff ? theme.dimOnHighlight : theme.onHighlight
  return isOff ? theme.dim : theme.text
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    width: MENU_WIDTH,
    padding: MENU_PADDING,
    borderRadius: RADIUS
  },
  above: { left: MENU_LEFT, bottom: '100%', marginBottom: 12 },
  below: { right: MENU_LEFT, top: '100%', marginTop: 12 },
  ring: {
    height: MENU_ROW_HEIGHT,
    padding: RING_GAP,
    borderRadius: ROW_RADIUS + RING_GAP + RING_WIDTH,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent'
  },
  focusedRing: { borderColor: theme.highlight },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    borderRadius: ROW_RADIUS
  },
  focusedRow: { backgroundColor: theme.highlight },
  label: { flex: 1, fontSize: 26 }
})

export { OptionMenu }
