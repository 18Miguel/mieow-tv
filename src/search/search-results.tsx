import { StyleSheet } from 'react-native'

import type { FocusGroup } from '@/focus/moves.ts'
import type { JellyfinClient } from '@/jellyfin/client.ts'
import { useStrings } from '@/language/language-context.ts'
import { RowList, RowListSkeleton } from '@/titles/row-list.tsx'
import { TitleRow } from '@/titles/title-row.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import { resultRows } from './search-group.ts'
import type { Found } from './start-search.ts'

interface Props {
  readonly client: Pick<JellyfinClient, 'landscapeUrl'>
  readonly found: Found | null
  readonly problem: string | null
  readonly keptIn: (group: FocusGroup) => string | null
  readonly focusedIn: (group: string) => string | null
}

function SearchResults({ client, found, problem, keptIn, focusedIn }: Props) {
  const strings = useStrings()
  if (!found)
    return problem === null ? <RowListSkeleton /> : <Message text={problem} />
  const rows = resultRows(found)
  if (rows.length === 0)
    return <Message text={strings.nothingFound(found.term)} />
  return (
    <RowList
      current={0}
      rows={rows.map(({ name, titles, group }) => ({
        name,
        content: (
          <TitleRow
            client={client}
            heading={strings[name]}
            titles={titles}
            current={keptIn(group)}
            focused={focusedIn(group.name)}
          />
        )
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
