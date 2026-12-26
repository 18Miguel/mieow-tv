import { type ReactElement, useEffect, useRef, useState } from 'react'
import { FlatList } from 'react-native'

const WINDOW = 3

interface Props<Item> {
  readonly items: readonly Item[]
  readonly step: number
  readonly current: string | null
  readonly keyOf: (item: Item) => string
  readonly renderItem: (item: Item) => ReactElement
}

const firstVisible = (index: number) => Math.max(0, index - 1)

function ScrollingRow<Item>({
  items,
  step,
  current,
  keyOf,
  renderItem
}: Props<Item>) {
  const index = items.findIndex((item) => keyOf(item) === current)
  const list = useRef<FlatList<Item>>(null)
  const [firstIndex] = useState(() => firstVisible(index))
  const scrolledTo = useRef(Math.max(0, index))

  useEffect(() => {
    if (index === -1 || scrolledTo.current === index) return
    scrolledTo.current = index
    list.current?.scrollToOffset({
      offset: firstVisible(index) * step,
      animated: true
    })
  }, [index, step])

  return (
    <FlatList
      ref={list}
      horizontal
      windowSize={WINDOW}
      data={items}
      extraData={renderItem}
      initialScrollIndex={firstIndex}
      keyExtractor={keyOf}
      getItemLayout={(_, at) => ({
        length: step,
        offset: step * at,
        index: at
      })}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => renderItem(item)}
    />
  )
}

export { ScrollingRow }
