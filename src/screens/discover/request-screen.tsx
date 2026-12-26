import { StyleSheet, View } from 'react-native'

import { useFocus } from '@/shared/focus/use-focus.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import type { SeerrAccess } from '@/shared/seerr/open-seerr.ts'
import { type SeerrTitle, inLibrary } from '@/shared/seerr/seerr-title.ts'
import { Button } from '@/shared/ui/button.tsx'
import { RING } from '@/shared/ui/glass-pill.tsx'
import { Notice } from '@/shared/ui/notice.tsx'
import { Backdrop } from '@/widgets/titles/backdrop.tsx'
import { DetailsFrame } from '@/widgets/titles/details-frame.tsx'
import {
  BUTTONS_HEIGHT,
  ROOM_ABOVE_BUTTONS
} from '@/widgets/titles/row-scroll.ts'

import { canRequest } from './can-request.ts'
import { SeasonMenu } from './season-menu.tsx'
import { useRequest } from './use-request.ts'
import { useSeasonChoice } from './use-season-choice.ts'
import { useSeerrDetails } from './use-seerr-details.ts'
import { useSeerrFacts } from './use-seerr-facts.ts'

const BUTTONS = 'request-buttons'
const REQUEST = 'request'
const OPEN = 'open'

interface Props {
  readonly access: SeerrAccess
  readonly listed: SeerrTitle
  readonly onOpenTitle: (title: MediaItem) => void
}

function RequestScreen({
  access: { seerr, permissions },
  listed,
  onOpenTitle
}: Props) {
  const strings = useStrings()
  const { details, problem, readAfterRequest } = useSeerrDetails(seerr, listed)
  const { title, minutes, genres, seasons } = details ?? {
    title: listed,
    minutes: null,
    genres: [],
    seasons: []
  }
  const facts = useSeerrFacts(title, minutes)
  const owned = inLibrary(title)
  const isOffered = details !== null && canRequest(permissions, details)

  const choice = useSeasonChoice(seasons)
  const request = useRequest({
    seerr,
    title: listed,
    onRequested: () => {
      choice.clear()
      readAfterRequest()
    }
  })

  const press: Readonly<Record<string, () => void>> = {
    [REQUEST]: () => {
      if (request.isSending) return
      if (title.kind === 'series') choice.ask()
      else void request.send([])
    },
    [OPEN]: () => {
      if (owned) onOpenTitle(owned)
    }
  }

  const { isFocused } = useFocus({
    group: {
      kind: 'row',
      name: BUTTONS,
      children: [...(isOffered ? [REQUEST] : []), ...(owned ? [OPEN] : [])]
    },
    onSelect: ({ item }) => press[item]?.()
  })
  const shownNotice = request.message ?? problem

  return (
    <View style={styles.page}>
      <Backdrop
        url={seerr.pictureUrl(title.backdropPath, 'w1280')}
        dimmed={false}
      />
      <DetailsFrame
        name={title.name}
        logoUrl={null}
        facts={facts}
        texts={{
          Genres: genres,
          ...(title.overview !== null && { Overview: title.overview })
        }}
        isLoading={details === null && problem === null}
      >
        <View style={styles.buttons}>
          {isOffered && (
            <View>
              {choice.isOpen && (
                <SeasonMenu
                  seasons={seasons}
                  chosen={choice.chosen}
                  onChange={choice.choose}
                  onSend={() => {
                    choice.close()
                    void request.send(choice.chosen)
                  }}
                />
              )}
              <Button
                look="blurred"
                icon="add"
                label={request.isSending ? strings.requesting : strings.request}
                focused={isFocused(BUTTONS, REQUEST)}
              />
            </View>
          )}
          {owned && (
            <Button
              look="blurred"
              icon="library"
              label={strings.openInLibrary}
              focused={isFocused(BUTTONS, OPEN)}
            />
          )}
        </View>
      </DetailsFrame>
      {shownNotice !== null && <Notice text={shownNotice} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  buttons: {
    height: BUTTONS_HEIGHT,
    flexDirection: 'row',
    gap: 10,
    marginTop: ROOM_ABOVE_BUTTONS,
    marginHorizontal: -RING
  }
})

export { RequestScreen }
