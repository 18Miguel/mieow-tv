import { useEffect, useRef } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { useFocus } from '@/focus/use-focus.ts'
import { Icon } from '@/ui/icon.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import type { Option } from './track-options.ts'

const ROW_HEIGHT = 72
const ROWS_SHOWN = 6

interface Props {
  readonly layer: string
  readonly options: readonly Option[]
  readonly current: string | null
  readonly onChoose: (key: string) => void
}

function TrackMenu({ layer, options, current, onChoose }: Props) {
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
  const rows = Math.min(options.length, ROWS_SHOWN)
  const firstRow = Math.max(
    0,
    Math.min((focused?.index ?? 0) - 2, options.length - rows)
  )
  const openedAt = useRef(firstRow).current

  useEffect(() => {
    list.current?.scrollToOffset({
      offset: firstRow * ROW_HEIGHT,
      animated: false
    })
  }, [firstRow])

  return (
    <View style={styles.menu}>
      <FlatList
        ref={list}
        style={{ height: rows * ROW_HEIGHT }}
        data={options}
        extraData={isFocused}
        initialScrollIndex={openedAt}
        keyExtractor={({ key }) => key}
        getItemLayout={(_, index) => ({
          length: ROW_HEIGHT,
          offset: ROW_HEIGHT * index,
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
    left: 7,
    bottom: '100%',
    width: 680,
    marginBottom: 12,
    padding: 12,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    backgroundColor: theme.menuOverVideo
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    borderRadius: 22
  },
  focusedRow: { backgroundColor: theme.accent },
  label: { flex: 1, fontSize: 26 }
})

export { TrackMenu }
