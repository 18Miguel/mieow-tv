import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useLayer } from '@/shared/focus/use-layer.ts'
import { usePressHandler } from '@/shared/focus/use-press-handler.ts'
import { castOf } from '@/shared/jellyfin/cast.ts'
import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import { type UsedTracks, usedTracks } from '@/shared/jellyfin/kept-tracks.ts'
import { qualityFor, qualityKey } from '@/shared/jellyfin/quality.ts'
import { secondsFromTicks } from '@/shared/jellyfin/time.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useFormats, useStrings } from '@/shared/language/language-context.ts'
import type { Settings } from '@/shared/settings/settings.ts'
import { Notice } from '@/shared/ui/notice.tsx'
import { PawTrack } from '@/shared/ui/paw-track.tsx'
import { Subtitle } from '@/shared/ui/subtitle.tsx'
import { useBriefly } from '@/shared/ui/use-briefly.ts'
import { useLasting } from '@/shared/ui/use-lasting.ts'
import { useMessage } from '@/shared/ui/use-message.ts'

import { badges } from './badges.ts'
import { CAST_SHOWN, PORTRAIT_SIZE } from './cast-card.tsx'
import {
  AUDIO_TRACKS,
  HEIGHT_WITH_CARD,
  QUALITY,
  SUBTITLES,
  SUMMARY_LAYER
} from './controls-layout.ts'
import { ControlsShade } from './controls-shade.tsx'
import { Controls } from './controls.tsx'
import { JumpChip } from './jump-chip.tsx'
import { addJump } from './jumps.ts'
import { OfferButton } from './offer-button.tsx'
import { PausedBadge } from './paused-badge.tsx'
import { Picture } from './picture.tsx'
import { FLASH_MS, PlayStateFlash } from './play-state-flash.tsx'
import { type PlayerAction, playerActionFor } from './player-keys.ts'
import { qualityOptions } from './quality-options.ts'
import { SimilarAtEndCard } from './similar-at-end-card.tsx'
import { type PlayState } from './state-disc.tsx'
import { Stats } from './stats.tsx'
import { SummaryCards } from './summary-cards.tsx'
import { OFF, audioOptions, subtitleOptions } from './track-options.ts'
import { useAwakeWhile } from './use-awake-while.ts'
import { useControls } from './use-controls.ts'
import { useEpisodeAfter } from './use-episode-after.ts'
import { useFullItem } from './use-full-item.ts'
import { useNextEpisode } from './use-next-episode.ts'
import { useOpenPanel } from './use-open-panel.ts'
import { usePlayback } from './use-playback.ts'
import { useSegments } from './use-segments.ts'
import { useSimilarAtEnd } from './use-similar-at-end.ts'
import { useSimilarTitles } from './use-similar-titles.ts'
import { useSkip } from './use-skip.ts'
import { useSubtitleText } from './use-subtitle-text.ts'
import { useTrickplay } from './use-trickplay.ts'

const JUMP_BACK_SECONDS = -10
const JUMP_FORWARD_SECONDS = 30
const MESSAGE_TOP = 130
const LOADING_SHOWN_AFTER_MS = 700

const jumpShownMs = () => 2000
const flashShownMs = () => FLASH_MS

interface Props {
  readonly client: JellyfinClient
  readonly item: MediaItem
  readonly versionId: string | undefined
  readonly tracksToKeep: UsedTracks | undefined
  readonly settings: Pick<
    Settings,
    'defaultQuality' | 'playsNext' | 'subtitleSize' | 'subtitlesDrawnBy'
  >
  readonly onChooseSimilar: (title: MediaItem) => void
  readonly onPlayNext: (episode: MediaItem, tracks: UsedTracks) => void
  readonly onClose: () => void
}

function PlayerScreen({
  client,
  item,
  versionId,
  tracksToKeep,
  settings: { defaultQuality, playsNext, subtitleSize, subtitlesDrawnBy },
  onChooseSimilar,
  onPlayNext,
  onClose
}: Props) {
  const strings = useStrings()
  const formats = useFormats()
  const [message, showMessage] = useMessage()
  const [jumped, showJumped] = useBriefly<number>(jumpShownMs)
  const [flashed, flash] = useBriefly<PlayState>(flashShownMs)
  const playback = usePlayback(
    client,
    item,
    { versionId, tracksToKeep, defaultQuality: qualityFor(defaultQuality) },
    subtitlesDrawnBy === 'tv',
    showMessage
  )
  const { player, plan, seconds, playing, isPaused, loading, hasEnded } =
    playback
  const { jump, tvDrawsSubtitle } = playback
  const subtitleText = useSubtitleText(
    client,
    item.Id,
    plan,
    seconds,
    showMessage
  )
  const trickplay = useTrickplay(client, item.Id, plan?.sourceId)
  const fullItem = useFullItem(client, item)
  const cast = castOf(client, fullItem, {
    limit: CAST_SHOWN,
    pictureHeight: PORTRAIT_SIZE
  })
  const similar = useSimilarTitles(client, item.SeriesId ?? item.Id)
  const summary = useLayer(SUMMARY_LAYER)
  const [showsStats, setShowsStats] = useState(false)
  const duration = plan?.duration ?? secondsFromTicks(item.RunTimeTicks)
  const isLoadingLong = useLasting(loading, LOADING_SHOWN_AFTER_MS)
  const controls = useControls(playing)
  const segments = useSegments(client, plan?.sourceId)
  const next = useEpisodeAfter(client, item)
  const { skip, forgetSkipped } = useSkip({
    item,
    hasNext: next !== null,
    segments,
    seconds,
    duration,
    controlsShown: controls.areShown,
    onSeek: playback.seekTo
  })
  const playNext = () => {
    if (!next || !plan) return
    playback.countAsFinished()
    onPlayNext(next, usedTracks(plan))
  }
  const similarAtEnd = useSimilarAtEnd({
    item,
    similar,
    hasEnded,
    controlsShown: controls.areShown,
    onHideControls: controls.hide,
    onClose
  })
  const nextEpisode = useNextEpisode({
    hasNext: next !== null,
    playsNext,
    segments,
    seconds,
    duration,
    playing,
    hasEnded,
    controlsShown: controls.areShown,
    onHideControls: controls.hide,
    onPlayNext: playNext,
    onEnd: similarAtEnd.settleEnd
  })
  const offer = similarAtEnd.isShown ? null : (nextEpisode ?? skip)
  useAwakeWhile(playing)

  const play = () => {
    playback.play()
    flash('play')
  }
  const pauseAndShowControls = () => {
    playback.pause()
    flash('pause')
    controls.show()
  }
  const togglePlay = () => (player.playing ? pauseAndShowControls() : play())

  const seekTo = (target: number) => {
    forgetSkipped()
    playback.seekTo(target)
  }

  const playFromBeginning = () => {
    seekTo(0)
    play()
    controls.hide()
  }

  const jumpBy = (by: number) => {
    forgetSkipped()
    jump(by)
    showJumped((total) => addJump(total, by))
  }
  const jumpBack = () => jumpBy(JUMP_BACK_SECONDS)
  const jumpForward = () => jumpBy(JUMP_FORWARD_SECONDS)

  const actions: Readonly<Record<PlayerAction, () => void>> = {
    togglePlay,
    play,
    pauseAndShowControls,
    showControls: controls.show,
    jumpBack,
    jumpForward,
    takeOffer: () => offer?.press()
  }

  usePressHandler((key) => {
    controls.keepShown()
    const action = playerActionFor(key, {
      controlsShown: controls.areShown,
      offerShown: offer !== null,
      hasEnded
    })
    if (action) actions[action]()
  })

  const choices = {
    [AUDIO_TRACKS]: {
      options: audioOptions(plan?.audio ?? [], strings),
      current: plan?.audioIndex === undefined ? null : String(plan.audioIndex),
      onChoose: (key: string) => playback.chooseAudio(Number(key))
    },
    [SUBTITLES]: {
      options: subtitleOptions(plan?.subtitles ?? [], strings),
      current: plan?.subtitle ? String(plan.subtitle.Index) : OFF,
      onChoose: (key: string) =>
        playback.chooseSubtitle(
          plan?.subtitles.find(({ Index }) => String(Index) === key) ?? null
        )
    },
    [QUALITY]: {
      options: qualityOptions(
        plan?.pictureSize ?? null,
        plan?.file.bitrate,
        strings,
        formats
      ),
      current: qualityKey(plan?.quality ?? null),
      onChoose: (key: string) => playback.chooseQuality(qualityFor(key))
    }
  }

  const { isOpen: isPanelOpen, controlsHeight } = useOpenPanel({
    [AUDIO_TRACKS]: choices[AUDIO_TRACKS].options.length,
    [SUBTITLES]: choices[SUBTITLES].options.length,
    [QUALITY]: choices[QUALITY].options.length
  })

  return (
    <View style={styles.page}>
      <Picture player={player} sizeUntilLoaded={plan?.pictureSize ?? null} />
      {(controls.areShown || similarAtEnd.isShown) && (
        <ControlsShade
          controlsHeight={
            similarAtEnd.isShown ? HEIGHT_WITH_CARD : controlsHeight
          }
          showsTitle={!summary.isOpen && !similarAtEnd.isShown}
        />
      )}
      {showsStats && (
        <Stats
          client={client}
          player={player}
          plan={plan}
          seconds={seconds}
          duration={duration}
          visible={!isPanelOpen && !similarAtEnd.isShown && message === null}
        />
      )}
      {subtitleText !== '' && !tvDrawsSubtitle && !similarAtEnd.isShown && (
        <View
          style={[
            styles.subtitles,
            controls.areShown && { bottom: controlsHeight + 50 }
          ]}
        >
          <Subtitle text={subtitleText} size={subtitleSize} />
        </View>
      )}
      {controls.areShown && (
        <Controls
          title={item.Name}
          seconds={seconds}
          duration={duration}
          choices={choices}
          trickplay={trickplay}
          offer={offer}
          statsShown={showsStats}
          onChosen={showMessage}
          onTogglePlay={togglePlay}
          onSeek={seekTo}
          onToggleStats={() => setShowsStats((shown) => !shown)}
          onHide={controls.hide}
        />
      )}
      {controls.areShown && (
        <SummaryCards
          client={client}
          item={fullItem}
          badges={plan ? badges(plan) : []}
          cast={cast}
          similar={similar}
          onPlayFromBeginning={playFromBeginning}
          onChooseSimilar={onChooseSimilar}
        />
      )}
      {similarAtEnd.isShown && (
        <SimilarAtEndCard
          client={client}
          titles={similar}
          startsAt={similarAtEnd.startsAt}
          onChoose={onChooseSimilar}
        />
      )}
      {offer && !controls.areShown && (
        <OfferButton label={offer.label} focused />
      )}
      {jumped !== null && (
        <JumpChip
          total={jumped}
          seconds={seconds}
          bottom={controls.areShown ? controlsHeight : 0}
        />
      )}
      {isPaused && !controls.areShown && <PausedBadge />}
      {flashed !== null && <PlayStateFlash key={flashed} state={flashed} />}
      {isLoadingLong && flashed === null && (
        <View style={styles.centre}>
          <PawTrack />
        </View>
      )}
      {message !== null && <Notice text={message} top={MESSAGE_TOP} />}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  subtitles: {
    position: 'absolute',
    right: 160,
    bottom: 70,
    left: 160,
    alignItems: 'center'
  },
  centre: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center'
  }
})

export { PlayerScreen }
