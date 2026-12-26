import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { useStrings } from '@/language/language-context.ts'
import { FontProvider } from '@/ui/font-context.ts'
import { FONTS } from '@/ui/font.ts'
import { Icon } from '@/ui/icon.tsx'
import { Subtitle } from '@/ui/subtitle.tsx'
import { Text } from '@/ui/text.tsx'
import { theme } from '@/ui/theme.ts'

import type { SettingName } from './setting-rows.ts'
import type { Settings } from './settings.ts'

const ICON_SIZE = 140

interface Props {
  readonly name: SettingName
  readonly settings: Pick<Settings, 'font' | 'subtitleSize'>
}

function SettingPreview({ name, settings: { font, subtitleSize } }: Props) {
  const strings = useStrings()
  const pictures: Readonly<Record<SettingName, ReactNode>> = {
    language: <Icon name="language" size={ICON_SIZE} color={theme.text} />,
    font: (
      <FontProvider value={FONTS[font]}>
        <Text style={styles.letters}>Aa</Text>
      </FontProvider>
    ),
    'subtitle-size': (
      <View style={styles.subtitle}>
        <Subtitle text={strings.subtitleSample} size={subtitleSize} />
      </View>
    ),
    'subtitles-drawn-by': (
      <Icon name="subtitles" size={ICON_SIZE} color={theme.text} />
    ),
    'default-quality': (
      <Icon name="quality" size={ICON_SIZE} color={theme.text} />
    ),
    'plays-next': <Icon name="skip" size={ICON_SIZE} color={theme.text} />
  }
  return pictures[name]
}

const styles = StyleSheet.create({
  letters: { color: theme.text, fontSize: 160, fontWeight: '600' },
  subtitle: { flex: 1, justifyContent: 'flex-end', padding: 24 }
})

export { SettingPreview }
