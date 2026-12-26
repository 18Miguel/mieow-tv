import { useEffect, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

import {
  JellyfinClient,
  JellyfinError,
  normalizeServer
} from '@/shared/jellyfin/client.ts'
import type { Session } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { BrandLogo } from '@/shared/ui/brand-logo.tsx'
import { useFont } from '@/shared/ui/font-context.ts'
import { glyphStyle } from '@/shared/ui/font.ts'
import { PawTrack, TRACK } from '@/shared/ui/paw-track.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'

const POLL_MS = 3000
const ADDRESS_SIZE = 36
const LOGO_HEIGHT = 88

interface Pending {
  readonly client: JellyfinClient
  readonly code: string
  readonly secret: string
}

interface Props {
  readonly deviceId: string
  readonly onSignedIn: (session: Session) => void
}

function SignInScreen({ deviceId, onSignedIn }: Props) {
  const strings = useStrings()
  const font = useFont()
  const [address, setAddress] = useState('')
  const [pending, setPending] = useState<Pending | null>(null)
  const [message, setMessage] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)

  const connect = async () => {
    if (address.trim() === '') return
    setMessage('')
    setIsConnecting(true)
    try {
      const client = new JellyfinClient(normalizeServer(address), deviceId)
      const { Code, Secret } = await client.startQuickConnect()
      setPending({ client, code: Code, secret: Secret })
    } catch (error) {
      setMessage(
        error instanceof JellyfinError && error.status === 401
          ? strings.quickConnectOff
          : problemText(error, strings)
      )
    } finally {
      setIsConnecting(false)
    }
  }

  useEffect(() => {
    if (!pending) return
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const poll = async () => {
      try {
        const session = await pending.client.finishQuickConnect(pending.secret)
        if (!active) return
        if (session) return onSignedIn(session)
      } catch (error) {
        if (!active) return
        const codeExpired = error instanceof JellyfinError
        if (codeExpired) {
          setPending(null)
          setMessage(strings.codeExpired)
          return
        }
      }
      timer = setTimeout(poll, POLL_MS)
    }
    timer = setTimeout(poll, POLL_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [pending, strings.codeExpired, onSignedIn])

  return (
    <View style={styles.page}>
      <BrandLogo height={LOGO_HEIGHT} />
      {pending ? (
        <>
          <Text style={styles.hint}>{strings.enterCode}</Text>
          <Text style={styles.code}>{pending.code}</Text>
        </>
      ) : (
        <>
          <Text style={styles.hint}>{strings.yourServer}</Text>
          <TextInput
            style={[styles.input, glyphStyle(font, ADDRESS_SIZE)]}
            value={address}
            onChangeText={setAddress}
            onSubmitEditing={connect}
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
