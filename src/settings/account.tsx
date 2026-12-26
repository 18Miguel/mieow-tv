import { StyleSheet, View } from 'react-native'

import type { Session } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { Button } from '@/ui/button.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

interface Props {
  readonly account: Pick<Session, 'userName' | 'server'>
  readonly isSignOutFocused: boolean
}

function Account({ account: { userName, server }, isSignOutFocused }: Props) {
  const strings = useStrings()
  return (
    <View style={styles.account}>
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={1}>
          {userName}
        </Text>
        <Text style={styles.server} numberOfLines={1}>
          {server}
        </Text>
      </View>
      <Button label={strings.signOut} focused={isSignOutFocused} />
    </View>
  )
}

const styles = StyleSheet.create({
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 40,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: theme.radius,
    backgroundColor: theme.surface
  },
  texts: { flexShrink: 1, gap: 4 },
  name: { color: theme.text, fontSize: 30, fontWeight: '600' },
  server: { color: theme.dim, fontSize: 24 }
})

export { Account }
