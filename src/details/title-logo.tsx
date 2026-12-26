import { Image } from 'expo-image'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { fitPicture } from '@/player/fit-picture.ts'
import type { Size } from '@/size.ts'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const LOGO = { width: 640, height: 140 }

interface Props {
  readonly name: string
  readonly logoUrl: string | null
}

function TitleLogo({ name, logoUrl }: Props) {
  const [picture, setPicture] = useState<Size | null>(null)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (logoUrl === null || logoUrl === failedUrl)
    return (
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
    )

  const { width, height } = picture ? fitPicture(picture, LOGO) : LOGO
  return (
    <View style={styles.logo}>
      <Image
        source={{ uri: logoUrl }}
        style={[{ width, height }, picture === null && styles.unmeasured]}
        contentFit="contain"
        onLoad={({ source }) => setPicture(source)}
        onError={() => setFailedUrl(logoUrl)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  name: { color: theme.text, fontSize: 72, fontWeight: '700' },
  logo: { ...LOGO, justifyContent: 'flex-end' },
  unmeasured: { opacity: 0 }
})

export { LOGO, TitleLogo }
