import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'

import { useStrings } from '@/shared/language/language-context.ts'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { RowList, RowListSkeleton } from '@/widgets/titles/row-list.tsx'

import { type ResultRow, type Titled, resultRows } from './search-group.ts'
import type { Found } from './start-search.ts'

interface Props<Title extends Titled> {
  readonly found: Found<Title> | null
  readonly problem: string | null
  readonly renderRow: (row: ResultRow<Title>, heading: string) => ReactNode
}

function SearchResults<Title extends Titled>({
  found,
  problem,
  renderRow
}: Props<Title>) {
  const strings = useStrings()
  if (!found)
    return problem === null ? <RowListSkeleton /> : <Message text={problem} />
  const rows = resultRows(found)
  if (rows.length === 0)
    return <Message text={strings.nothingFound(found.term)} />
  return (
    <RowList
      current={0}
      rows={rows.map((row) => ({
        name: row.name,
        content: renderRow(row, strings[row.name])
      }))}
    />
  )
}

function Message({ text }: { readonly text: string }) {
  return <Text style={styles.message}>{text}</Text>
}

const styles = StyleSheet.create({
  message: { marginHorizontal: 80, color: theme.text, fontSize: 32 }
})

export { SearchResults }
