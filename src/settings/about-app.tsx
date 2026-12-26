import { StyleSheet, View } from 'react-native'

import { APP_VERSION } from '@/jellyfin/client.ts'
import { BrandLogo } from '@/ui/brand-logo.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

const LOGO_HEIGHT = 44

function AboutApp() {
  return (
    <View style={styles.corner}>
      <BrandLogo height={LOGO_HEIGHT} />
      <Text style={styles.version}>{APP_VERSION}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', bottom: 56, left: 80, gap: 10 },
  version: { color: theme.dim, fontSize: 24 }
})

export { AboutApp }
