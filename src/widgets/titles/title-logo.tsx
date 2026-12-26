import { Image } from 'expo-image'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { fitPicture } from '@/shared/fit-picture.ts'
import type { Size } from '@/shared/size.ts'
import { Bone, Skeleton } from '@/shared/ui/skeleton.tsx'
import { Text } from '@/shared/ui/text.tsx'
import { theme } from '@/shared/ui/theme.ts'
import { useLasting } from '@/shared/ui/use-lasting.ts'

const LOGO = { width: 640, height: 140 }
const BONE = { width: 460, height: 110 }
const BONE_AFTER_MS = 300

interface Props {
  readonly name: string
  readonly logoUrl: string | null
  readonly nameLines: number
}

function TitleLogo({ name, logoUrl, nameLines }: Props) {
  const [picture, setPicture] = useState<Size | null>(null)
  const isSlow = useLasting(picture === null, BONE_AFTER_MS)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (logoUrl === null || logoUrl === failedUrl)
    return (
      <Text style={styles.name} numberOfLines={nameLines}>
        {name}
      </Text>
    )

  const { width, height } = picture ? fitPicture(picture, LOGO) : LOGO
  return (
    <View style={styles.logo}>
      {isSlow && (
        <Skeleton style={styles.bone}>
          <Bone {...BONE} />
        </Skeleton>
      )}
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
  bone: { position: 'absolute', bottom: 0, left: 0 },
  unmeasured: { opacity: 0 }
})

export { LOGO, TitleLogo }
