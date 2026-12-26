import { StyleSheet, View } from 'react-native'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats, useStrings } from '@/language/language-context.ts'
import { factsAbout } from '@/titles/facts.ts'
import { TitleHeader, TitleTexts } from '@/titles/title-header.tsx'
import { LOGO } from '@/titles/title-logo.tsx'

import { episodeTitle } from './card-text.ts'
import { FOCUSED_TITLE_BOTTOM } from './home-layout.ts'

const OVERVIEW_LINES = 3

interface Props {
  readonly client: Pick<JellyfinClient, 'logoUrl'>
  readonly video: MediaItem
}

function FocusedTitle({ client, video }: Props) {
  const episode = episodeTitle(video, useStrings())
  const facts = factsAbout(video, useFormats())
  return (
    <View style={styles.title}>
      <TitleHeader
        name={video.SeriesName ?? video.Name}
        logoUrl={client.logoUrl(video, LOGO.height)}
        facts={episode === null ? facts : [episode, ...facts]}
      >
        <TitleTexts title={video} overviewLines={OVERVIEW_LINES} />
      </TitleHeader>
    </View>
  )
}

const styles = StyleSheet.create({
  title: { position: 'absolute', bottom: FOCUSED_TITLE_BOTTOM, left: 80 }
})

export { FocusedTitle }
