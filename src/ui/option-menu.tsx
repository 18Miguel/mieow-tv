import { useEffect, useRef } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { useFocus } from '@/focus/use-focus.ts'

import { GlassBlur } from './glass-blur.tsx'
import { glass, glassEdge } from './glass.ts'
import { Icon } from './icon.tsx'
import {
  MENU_LEFT,
  MENU_PADDING,
  MENU_ROW_HEIGHT,
  MENU_WIDTH,
  menuRows
} from './menu-size.ts'
import type { Option } from './option.ts'
import { Text } from './text.tsx'
import { theme } from './theme.ts'

const SURFACES = { shaded: glass, blurred: glassEdge }
const RADIUS = 32

interface Props {
  readonly layer: string
  readonly look?: keyof typeof SURFACES
  readonly options: readonly Option[]
  readonly current: string | null
  readonly onChoose: (key: string) => void
}

function OptionMenu({
  layer,
  look = 'shaded',
  options,
  current,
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
  const firstRow = Math.max(
    0,
    Math.min((focused?.index ?? 0) - 2, options.length - rows)
  )
  const openedAt = useRef(firstRow).current

  useEffect(() => {
    list.current?.scrollToOffset({
      offset: firstRow * MENU_ROW_HEIGHT,
      animated: false
    })
  }, [firstRow])

  return (
    <View style={[styles.menu, SURFACES[look]]}>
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
        renderItem={({ item: { key, label } }) => {
          const color = isFocused(layer, key) ? theme.onAccent : theme.text
          return (
            <View
              style={[styles.row, isFocused(layer, key) && styles.focusedRow]}
            >
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {label}
              </Text>
              {key === current && <Icon name="tick" size={30} color={color} />}
            </View>
          )
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    left: MENU_LEFT,
    bottom: '100%',
    width: MENU_WIDTH,
    marginBottom: 12,
    padding: MENU_PADDING,
    borderRadius: RADIUS
  },
  row: {
    height: MENU_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    borderRadius: 22
  },
  focusedRow: { backgroundColor: theme.accent },
  label: { flex: 1, fontSize: 26 }
})

export { OptionMenu }
