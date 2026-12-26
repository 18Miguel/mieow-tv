import { createVideoPlayer } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, Text, View, useTVEventHandler } from 'react-native';
import type { JellyfinClient } from '../jellyfin/client.ts';
import { type PlaybackPlan, planPlayback } from '../jellyfin/playback.ts';
import { type Cue, parseCues, textAt } from '../jellyfin/subtitles.ts';
import { TICKS_PER_SECOND, formatTime } from '../jellyfin/time.ts';
import type { MediaItem, MediaStream } from '../jellyfin/types.ts';
import { Picture } from '../player/picture.tsx';
import { Button } from '../ui/button.tsx';
import { theme } from '../ui/theme.ts';

const HIDE_AFTER_MS = 5000;
const REPORT_EVERY_MS = 10_000;
const CONTROLS = ['play', 'audio', 'subtitles'] as const;

interface Props {
  readonly client: JellyfinClient;
  readonly item: MediaItem;
  readonly onClose: () => void;
}

const name = (stream: MediaStream | undefined) =>
  stream?.DisplayTitle ?? stream?.Language ?? (stream ? `Track ${stream.Index}` : 'Off');

const isBurnedIn = (subtitle: MediaStream | undefined) =>
  subtitle !== undefined && !subtitle.IsTextSubtitleStream;

export function PlayerScreen({ client, item, onClose }: Props) {
  const [player] = useState(() => {
    const created = createVideoPlayer(null);
    created.timeUpdateEventInterval = 0.25;
    return created;
  });
  const [plan, setPlan] = useState<PlaybackPlan | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('Loading…');
  const [subtitle, setSubtitle] = useState<MediaStream | undefined>();
  const [cues, setCues] = useState<readonly Cue[]>([]);
  const [control, setControl] = useState(0);
  const [touched, setTouched] = useState(() => Date.now());
  const [visible, setVisible] = useState(true);
  const active = useRef<PlaybackPlan | null>(null);
  const resumeAt = useRef(0);
  const position = useRef(0);
  const request = useRef(0);

  const report = (event: 'start' | 'progress' | 'stop') => {
    const current = active.current;
    if (!current) return;
    client
      .report(event, {
        ItemId: item.Id,
        MediaSourceId: current.sourceId,
        PlaySessionId: current.playSessionId,
        PlayMethod: current.method,
        AudioStreamIndex: current.audioIndex,
        PositionTicks: Math.round(position.current * TICKS_PER_SECOND),
        IsPaused: !player.playing,
        CanSeek: true,
      })
      .catch((error: unknown) => console.warn(`[player] ${event} not reported`, error));
  };

  const open = async (from: number, audioIndex?: number, burnIndex?: number) => {
    const id = ++request.current;
    setMessage('Loading…');
    try {
      const next = await planPlayback(client, item.Id, audioIndex, burnIndex);
      if (id !== request.current) return;
      if (active.current) report('stop');
      active.current = next;
      resumeAt.current = from;
      position.current = from;
      setPlan(next);
      console.log(`[player] ${next.method}, audio ${next.audioIndex ?? 'default'}`);
      await player.replaceAsync({ uri: next.url });
      if (id !== request.current) return;
      player.play();
      report('start');
    } catch (error) {
      if (id === request.current) setMessage(String(error));
    }
  };

  useEffect(() => {
    const subscriptions = [
      player.addListener('sourceLoad', ({ availableAudioTracks }) => {
        const wanted = active.current?.audioTrackPosition;
        const track = wanted == null ? undefined : availableAudioTracks[wanted];
        if (track && track.id !== player.audioTrack?.id) player.audioTrack = track;
        if (resumeAt.current > 0) player.currentTime = resumeAt.current;
        resumeAt.current = 0;
      }),
      player.addListener('timeUpdate', ({ currentTime }) => {
        if (resumeAt.current > 0) return;
        position.current = currentTime;
        setTime(currentTime);
      }),
      player.addListener('playingChange', ({ isPlaying }) => {
        setPlaying(isPlaying);
        report('progress');
      }),
      player.addListener('statusChange', ({ status, error }) => {
        if (status === 'readyToPlay') setMessage('');
        if (status === 'loading') setMessage('Loading…');
        if (status === 'error') setMessage(`Playback failed. ${error?.message ?? ''}`);
      }),
      player.addListener('playToEnd', onClose),
    ];
    const timer = setInterval(() => report('progress'), REPORT_EVERY_MS);
    void open((item.UserData?.PlaybackPositionTicks ?? 0) / TICKS_PER_SECOND);
    return () => {
      request.current++;
      clearInterval(timer);
      for (const subscription of subscriptions) subscription.remove();
      report('stop');
      player.release();
    };
  }, []);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, []);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), HIDE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [touched]);

  const nextAudio = () => {
    if (!plan || plan.audio.length < 2) return;
    const index = plan.audio.findIndex((stream) => stream.Index === plan.audioIndex);
    const next = plan.audio[(index + 1) % plan.audio.length]!;
    const burned = isBurnedIn(subtitle) ? subtitle?.Index : undefined;
    void open(position.current, next.Index, burned);
  };

  const nextSubtitle = async () => {
    if (!plan) return;
    const index = plan.subtitles.findIndex((stream) => stream.Index === subtitle?.Index);
    const next = plan.subtitles[index + 1];
    const wasBurned = isBurnedIn(subtitle);
    const burn = isBurnedIn(next);
    setSubtitle(next);
    setCues([]);
    if (burn || wasBurned) void open(position.current, plan.audioIndex, burn ? next?.Index : undefined);
    if (!next || burn) return;
    try {
      const events = await client.subtitleEvents(item.Id, plan.sourceId, next.Index);
      setSubtitle((current) => {
        if (current?.Index === next.Index) setCues(parseCues(events));
        return current;
      });
    } catch (error) {
      setMessage(`Subtitles failed. ${String(error)}`);
    }
  };

  const toggle = () => (player.playing ? player.pause() : player.play());

  const jumpWithHiddenControls = (eventType: string) => {
    if (eventType === 'right') player.seekBy(30);
    if (eventType === 'left') player.seekBy(-10);
  };

  useTVEventHandler(({ eventType }) => {
    setTouched(Date.now());
    if (eventType === 'playPause') return toggle();
    if (eventType === 'fastForward') return player.seekBy(30);
    if (eventType === 'rewind') return player.seekBy(-10);
    if (!visible) return jumpWithHiddenControls(eventType);
    if (eventType === 'right') setControl((index) => Math.min(CONTROLS.length - 1, index + 1));
    if (eventType === 'left') setControl((index) => Math.max(0, index - 1));
    if (eventType !== 'select') return;
    const chosen = CONTROLS[control];
    if (chosen === 'play') toggle();
    if (chosen === 'audio') nextAudio();
    if (chosen === 'subtitles') void nextSubtitle();
  });

  const duration = (item.RunTimeTicks ?? 0) / TICKS_PER_SECOND;
  const progress = duration > 0 ? Math.min(1, time / duration) : 0;
  const line = textAt(cues, time);
  const audio = plan?.audio.find((stream) => stream.Index === plan.audioIndex);
  const labels = {
    play: playing ? 'Pause' : 'Play',
    audio: `Audio: ${name(audio)}`,
    subtitles: `Subtitles: ${name(subtitle)}`,
  };

  return (
    <View style={styles.page}>
      <Picture player={player} sizeUntilLoaded={plan?.pictureSize ?? null} />
      {line !== '' && (
        <View style={[styles.subtitles, visible && styles.raised]}>
          <Text style={styles.subtitle}>{line}</Text>
        </View>
      )}
      {message !== '' && <Text style={styles.message}>{message}</Text>}
      {visible && (
        <View style={styles.controls}>
          <Text style={styles.title}>{item.Name}</Text>
          <View style={styles.bar}>
            <View style={[styles.progress, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.time}>
            {`${formatTime(time)} / ${formatTime(duration)}   ${plan?.method ?? ''}`}
          </Text>
          <View style={styles.buttons}>
            {CONTROLS.map((key, index) => (
              <Button key={key} label={labels[key]} focused={index === control} />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  controls: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    padding: 60,
    gap: 18,
    backgroundColor: theme.scrim,
  },
  title: { color: theme.text, fontSize: 40, fontWeight: '700' },
  bar: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255, 255, 255, 0.25)' },
  progress: { height: 8, borderRadius: 4, backgroundColor: theme.text },
  time: { color: theme.dim, fontSize: 24 },
  buttons: { flexDirection: 'row', gap: 20 },
  subtitles: { position: 'absolute', right: 160, bottom: 70, left: 160, alignItems: 'center' },
  raised: { bottom: 370 },
  subtitle: {
    color: theme.text,
    fontSize: 46,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  message: { position: 'absolute', top: 60, left: 60, color: theme.text, fontSize: 28 },
});
