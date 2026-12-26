import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

import type { Session } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { BrandLogo } from '@/shared/ui/brand-logo.tsx'
import { useFont } from '@/shared/ui/font-context.ts'
import { glyphStyle } from '@/shared/ui/font.ts'
import { PawTrack, TRACK } from '@/shared/ui/paw-track.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

import { useQuickConnect } from './use-quick-connect.ts'

const ADDRESS_SIZE = 36
const LOGO_HEIGHT = 88

interface Props {
  readonly deviceId: string
  readonly onSignedIn: (session: Session) => void
}

function SignInScreen({ deviceId, onSignedIn }: Props) {
  const strings = useStrings()
  const font = useFont()
  const [address, setAddress] = useState('')
  const { code, message, isConnecting, connect } = useQuickConnect(
    deviceId,
    onSignedIn
  )

  return (
    <View style={styles.page}>
      <BrandLogo height={LOGO_HEIGHT} />
      {code !== null ? (
        <>
          <Text style={styles.hint}>{strings.enterCode}</Text>
          <Text style={styles.code}>{code}</Text>
        </>
      ) : (
        <>
          <Text style={styles.hint}>{strings.yourServer}</Text>
          <TextInput
            style={[styles.input, glyphStyle(font, ADDRESS_SIZE)]}
            value={address}
            onChangeText={setAddress}
            onSubmitEditing={() => connect(address)}
            placeholder="192.168.1.10:8096"
            placeholderTextColor={theme.dim}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            submitBehavior="submit"
            returnKeyType="go"
            autoFocus
          />
        </>
      )}
      <View style={styles.status}>
        {isConnecting ? (
          <PawTrack />
        ) : (
          <Text style={styles.message}>{message}</Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  hint: { color: theme.dim, fontSize: 30 },
  code: {
    color: theme.text,
    fontSize: 120,
    fontWeight: '700',
    letterSpacing: 16
  },
  input: {
    width: 800,
    padding: 24,
    borderRadius: theme.radius,
    backgroundColor: theme.surface,
    color: theme.text
  },
  status: { minHeight: TRACK.height, alignItems: 'center' },
  message: { color: theme.dim, fontSize: 26 }
})

export { SignInScreen }
