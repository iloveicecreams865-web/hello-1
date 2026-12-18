import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, ArrowLeft, Swords } from 'lucide-react';
import { LmsPairId, RecordedMatch, ReplayHudFrame } from '../types/matchReplay';
import { ArenaSettings } from '../types/simulation';
import { soundEngine } from '../services/audio';
import { DuelHud } from './DuelHud';
import { CutoutImg } from './CutoutImg';

interface MatchReplayPlayerProps {
  match: RecordedMatch;
  settings: ArenaSettings;
  duelScore: { red: number; blue: number };
  onExitReplay: () => void;
  onNewBattle: () => void;
}

function formatTimeMs(ms: number): string {
  const safeSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const MatchReplayPlayer: React.FC<MatchReplayPlayerProps> = ({
  match,
  settings,
  duelScore,
  onExitReplay,
  onNewBattle,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentMs, setCurrentMs] = useState<number>(0);

  const nextCueIdxRef = useRef<number>(0);
  const lastSyncWallRef = useRef<number>(performance.now());
  const virtualMsRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(true);
  const playbackRateRef = useRef<number>(1);
  const lastReplayKothMatchSegRef = useRef<{ startMs: number; baseOffsetSec: number } | null>(null);

  isPlayingRef.current = isPlaying;
  playbackRateRef.current = playbackRate;

  const totalDurationMs = Math.max(250, match.durationMs);

  const findCueIndexAfter = useCallback(
    (ms: number) => {
      const cues = match.audioCues;
      let lo = 0;
      let hi = cues.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cues[mid].tMs <= ms) {
          lo = mid + 1;
        } else {
          hi = mid;
        }
      }
      return lo;
    },
    [match.audioCues]
  );

  // Build active LMS music intervals from recorded audio cues (with HUD frame fallback)
  const lmsIntervals = useMemo(() => {
    const intervals: Array<{ startMs: number; endMs: number | null; pairId: LmsPairId }> = [];
    for (const cue of match.audioCues) {
      if (cue.payload.kind === 'startLmsMusic') {
        const pairId: LmsPairId = cue.payload.pairId || 'cereal_killer_vs_police_guy';
        const prev = intervals[intervals.length - 1];
        if (prev && prev.endMs === null) {
          prev.endMs = cue.tMs;
        }
        intervals.push({ startMs: cue.tMs, endMs: null, pairId });
      } else if (cue.payload.kind === 'stopLmsMusic') {
        const prev = intervals[intervals.length - 1];
        if (prev && prev.endMs === null) {
          prev.endMs = cue.tMs;
        }
      }
    }

    if (intervals.length === 0 && match.hudFrames.length > 0) {
      let openStartMs: number | null = null;
      let openPairId: LmsPairId | null = null;
      for (const frame of match.hudFrames) {
        if (openStartMs === null && frame.lmsPairId) {
          openStartMs = frame.tMs;
          openPairId = frame.lmsPairId;
        }
        if (openStartMs !== null) {
          const aliveTeams = new Set(
            frame.fighters.filter((f) => f.isAlive && !f.isTagReserve).map((f) => f.team || f.id)
          );
          if (aliveTeams.size <= 1) {
            intervals.push({
              startMs: openStartMs,
              endMs: frame.tMs,
              pairId: openPairId || 'cereal_killer_vs_police_guy',
            });
            openStartMs = null;
            openPairId = null;
            break;
          }
        }
      }
      if (openStartMs !== null && openPairId) {
        intervals.push({ startMs: openStartMs, endMs: null, pairId: openPairId });
      }
    }
    return intervals;
  }, [match.audioCues, match.hudFrames]);

  const getActiveLmsAtMs = useCallback(
    (ms: number) => {
      for (let i = lmsIntervals.length - 1; i >= 0; i--) {
        const it = lmsIntervals[i];
        if (ms >= it.startMs && (it.endMs === null || ms < it.endMs)) {
          return it;
        }
      }
      return null;
    },
    [lmsIntervals]
  );

  // Build active KOTH Match music intervals from recorded audio cues (with HUD frame fallback)
  const kothMatchMusicIntervals = useMemo(() => {
    const intervals: Array<{ startMs: number; endMs: number | null; baseOffsetSec: number }> = [];
    for (const cue of match.audioCues) {
      if (cue.payload.kind === 'startKothMatchMusic') {
        const prev = intervals[intervals.length - 1];
        if (prev && prev.endMs === null) {
          prev.endMs = cue.tMs;
        }
        intervals.push({
          startMs: cue.tMs,
          endMs: null,
          baseOffsetSec: cue.payload.startOffsetSec ?? 0,
        });
      } else if (cue.payload.kind === 'stopKothMatchMusic') {
        const prev = intervals[intervals.length - 1];
        if (prev && prev.endMs === null) {
          prev.endMs = cue.tMs;
        }
      }
    }

    if (intervals.length === 0 && match.hudFrames.length > 0) {
      let openStartMs: number | null = null;
      for (const frame of match.hudFrames) {
        const isKothMatchActive = Boolean(
          frame.kothState && !frame.kothState.overtime && !frame.kothState.winnerTeam
        );
        if (openStartMs === null && isKothMatchActive) {
          openStartMs = frame.tMs;
        } else if (openStartMs !== null && !isKothMatchActive) {
          intervals.push({ startMs: openStartMs, endMs: frame.tMs, baseOffsetSec: 0 });
          openStartMs = null;
        }
      }
      if (openStartMs !== null) {
        intervals.push({ startMs: openStartMs, endMs: null, baseOffsetSec: 0 });
      }
    }
    return intervals;
  }, [match.audioCues, match.hudFrames]);

  const getActiveKothMatchMusicAtMs = useCallback(
    (ms: number) => {
      for (let i = kothMatchMusicIntervals.length - 1; i >= 0; i--) {
        const it = kothMatchMusicIntervals[i];
        if (ms >= it.startMs && (it.endMs === null || ms < it.endMs)) {
          return it;
        }
      }
      return null;
    },
    [kothMatchMusicIntervals]
  );

  // Build active KOTH Overtime music intervals from recorded audio cues (with HUD frame fallback)
  const kothOvertimeIntervals = useMemo(() => {
    const intervals: Array<{ startMs: number; endMs: number | null }> = [];
    for (const cue of match.audioCues) {
      if (cue.payload.kind === 'startKothOvertimeMusic') {
        const prev = intervals[intervals.length - 1];
        if (prev && prev.endMs === null) {
          prev.endMs = cue.tMs;
        }
        intervals.push({ startMs: cue.tMs, endMs: null });
      } else if (cue.payload.kind === 'stopKothOvertimeMusic') {
        const prev = intervals[intervals.length - 1];
        if (prev && prev.endMs === null) {
          prev.endMs = cue.tMs;
        }
      }
    }

    if (intervals.length === 0 && match.hudFrames.length > 0) {
      let openStartMs: number | null = null;
      for (const frame of match.hudFrames) {
        const isOvActive = Boolean(frame.kothState?.overtime && !frame.kothState?.winnerTeam);
        if (openStartMs === null && isOvActive) {
          openStartMs = frame.tMs;
        } else if (openStartMs !== null && !isOvActive) {
          intervals.push({ startMs: openStartMs, endMs: frame.tMs });
          openStartMs = null;
        }
      }
      if (openStartMs !== null) {
        intervals.push({ startMs: openStartMs, endMs: null });
      }
    }
    return intervals;
  }, [match.audioCues, match.hudFrames]);

  const getActiveKothOvertimeAtMs = useCallback(
    (ms: number) => {
      for (let i = kothOvertimeIntervals.length - 1; i >= 0; i--) {
        const it = kothOvertimeIntervals[i];
        if (ms >= it.startMs && (it.endMs === null || ms < it.endMs)) {
          return it;
        }
      }
      return null;
    },
    [kothOvertimeIntervals]
  );

  // Stop any stray audio and reset timeline pointers on match change / unmount
  useEffect(() => {
    nextCueIdxRef.current = 0;
    virtualMsRef.current = 0;
    lastReplayKothMatchSegRef.current = null;
    setCurrentMs(0);
    setIsPlaying(true);
    soundEngine.stopAllActiveAudio();
    return () => {
      soundEngine.stopAllActiveAudio();
    };
  }, [match]);

  // Sync video playbackRate when speed changes
  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Sync video play/pause and LMS / KOTH music state
  useEffect(() => {
    const v = videoRef.current;
    if (isPlaying) {
      if (v) {
        v.playbackRate = playbackRateRef.current;
        void v.play().catch(() => {});
      }
      const activeMs = v ? Math.min(totalDurationMs, Math.max(0, v.currentTime * 1000)) : virtualMsRef.current;
      const activeLms = getActiveLmsAtMs(activeMs);
      soundEngine.syncReplayLmsMusic(
        activeLms ? activeLms.pairId : null,
        activeLms ? (activeMs - activeLms.startMs) / 1000 : 0
      );
      const activeKothMatch = getActiveKothMatchMusicAtMs(activeMs);
      const segChanged = Boolean(
        activeKothMatch &&
          (!lastReplayKothMatchSegRef.current ||
            lastReplayKothMatchSegRef.current.startMs !== activeKothMatch.startMs ||
            lastReplayKothMatchSegRef.current.baseOffsetSec !== activeKothMatch.baseOffsetSec)
      );
      lastReplayKothMatchSegRef.current = activeKothMatch
        ? { startMs: activeKothMatch.startMs, baseOffsetSec: activeKothMatch.baseOffsetSec }
        : null;
      soundEngine.syncReplayKothMatchMusic(
        Boolean(activeKothMatch),
        activeKothMatch
          ? activeKothMatch.baseOffsetSec + (activeMs - activeKothMatch.startMs) / 1000
          : 0,
        segChanged
      );
      const activeOvertime = getActiveKothOvertimeAtMs(activeMs);
      soundEngine.syncReplayKothOvertimeMusic(
        Boolean(activeOvertime),
        activeOvertime ? (activeMs - activeOvertime.startMs) / 1000 : 0
      );
    } else {
      if (v) {
        v.pause();
      }
      lastReplayKothMatchSegRef.current = null;
      soundEngine.stopAllActiveAudio();
    }
  }, [getActiveKothMatchMusicAtMs, getActiveKothOvertimeAtMs, getActiveLmsAtMs, isPlaying, totalDurationMs]);

  // Main animation loop for synced HUD + audio cue playback + fallback frame progression
  useEffect(() => {
    let rafId: number | null = null;
    lastSyncWallRef.current = performance.now();

    const tick = (now: number) => {
      const wallDt = Math.min(100, Math.max(0, now - lastSyncWallRef.current));
      lastSyncWallRef.current = now;

      const v = videoRef.current;
      let activeMs = virtualMsRef.current;

      if (match.videoUrl && v) {
        activeMs = Math.min(totalDurationMs, Math.max(0, v.currentTime * 1000));
        virtualMsRef.current = activeMs;
        if (v.ended) {
          if (isPlayingRef.current) {
            setIsPlaying(false);
            soundEngine.stopAllActiveAudio();
          }
          setCurrentMs(totalDurationMs);
        } else {
          setCurrentMs(activeMs);
        }
      } else {
        // Fallback JPEG frame timeline playback when MediaRecorder isn't available
        if (isPlayingRef.current) {
          activeMs = Math.min(totalDurationMs, activeMs + wallDt * playbackRateRef.current);
          virtualMsRef.current = activeMs;
          setCurrentMs(activeMs);
          if (activeMs >= totalDurationMs) {
            setIsPlaying(false);
            soundEngine.stopAllActiveAudio();
          }
        }
      }

      if (isPlayingRef.current) {
        const cues = match.audioCues;
        while (nextCueIdxRef.current < cues.length && cues[nextCueIdxRef.current].tMs <= activeMs) {
          const cue = cues[nextCueIdxRef.current];
          if (
            cue.payload.kind !== 'startLmsMusic' &&
            cue.payload.kind !== 'stopLmsMusic' &&
            cue.payload.kind !== 'startKothMatchMusic' &&
            cue.payload.kind !== 'stopKothMatchMusic' &&
            cue.payload.kind !== 'startKothOvertimeMusic' &&
            cue.payload.kind !== 'stopKothOvertimeMusic'
          ) {
            soundEngine.dispatchReplayCue(cue.payload);
          }
          nextCueIdxRef.current++;
        }

        const activeLms = getActiveLmsAtMs(activeMs);
        soundEngine.syncReplayLmsMusic(
          activeLms ? activeLms.pairId : null,
          activeLms ? (activeMs - activeLms.startMs) / 1000 : 0
        );
        const activeKothMatch = getActiveKothMatchMusicAtMs(activeMs);
        const segChanged = Boolean(
          activeKothMatch &&
            (!lastReplayKothMatchSegRef.current ||
              lastReplayKothMatchSegRef.current.startMs !== activeKothMatch.startMs ||
              lastReplayKothMatchSegRef.current.baseOffsetSec !== activeKothMatch.baseOffsetSec)
        );
        lastReplayKothMatchSegRef.current = activeKothMatch
          ? { startMs: activeKothMatch.startMs, baseOffsetSec: activeKothMatch.baseOffsetSec }
          : null;
        soundEngine.syncReplayKothMatchMusic(
          Boolean(activeKothMatch),
          activeKothMatch
            ? activeKothMatch.baseOffsetSec + (activeMs - activeKothMatch.startMs) / 1000
            : 0,
          segChanged
        );
        const activeOvertime = getActiveKothOvertimeAtMs(activeMs);
        soundEngine.syncReplayKothOvertimeMusic(
          Boolean(activeOvertime),
          activeOvertime ? (activeMs - activeOvertime.startMs) / 1000 : 0
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [getActiveKothMatchMusicAtMs, getActiveKothOvertimeAtMs, getActiveLmsAtMs, match, totalDurationMs]);

  const seekToMs = useCallback(
    (targetMs: number, autoPlay?: boolean) => {
      const clamped = Math.max(0, Math.min(totalDurationMs, targetMs));
      const prevMs = virtualMsRef.current;
      const shouldPlay = autoPlay !== undefined ? autoPlay : isPlayingRef.current;

      soundEngine.stopNonLmsActiveAudio();
      nextCueIdxRef.current = findCueIndexAfter(clamped);
      virtualMsRef.current = clamped;
      setCurrentMs(clamped);

      const targetLms = getActiveLmsAtMs(clamped);
      if (!shouldPlay || !targetLms) {
        soundEngine.stopLmsMusic();
      } else {
        const isJumpSeek = Math.abs(clamped - prevMs) > 600;
        soundEngine.syncReplayLmsMusic(
          targetLms.pairId,
          (clamped - targetLms.startMs) / 1000,
          isJumpSeek
        );
      }

      const targetKothMatch = getActiveKothMatchMusicAtMs(clamped);
      if (!shouldPlay || !targetKothMatch) {
        lastReplayKothMatchSegRef.current = null;
        soundEngine.stopKothMatchMusic();
      } else {
        const isJumpSeek = Math.abs(clamped - prevMs) > 600;
        const segChanged =
          !lastReplayKothMatchSegRef.current ||
          lastReplayKothMatchSegRef.current.startMs !== targetKothMatch.startMs ||
          lastReplayKothMatchSegRef.current.baseOffsetSec !== targetKothMatch.baseOffsetSec;
        lastReplayKothMatchSegRef.current = {
          startMs: targetKothMatch.startMs,
          baseOffsetSec: targetKothMatch.baseOffsetSec,
        };
        soundEngine.syncReplayKothMatchMusic(
          true,
          targetKothMatch.baseOffsetSec + (clamped - targetKothMatch.startMs) / 1000,
          isJumpSeek || segChanged
        );
      }

      const targetOvertime = getActiveKothOvertimeAtMs(clamped);
      if (!shouldPlay || !targetOvertime) {
        soundEngine.stopKothOvertimeMusic();
      } else {
        const isJumpSeek = Math.abs(clamped - prevMs) > 600;
        soundEngine.syncReplayKothOvertimeMusic(
          true,
          (clamped - targetOvertime.startMs) / 1000,
          isJumpSeek
        );
      }

      const v = videoRef.current;
      if (v) {
        try {
          v.currentTime = clamped / 1000;
        } catch {
          // ignore if video metadata isn't ready
        }
        if (shouldPlay) {
          v.playbackRate = playbackRateRef.current;
          void v.play().catch(() => {});
        }
      }
      if (autoPlay !== undefined) {
        setIsPlaying(autoPlay);
      }
    },
    [findCueIndexAfter, getActiveKothMatchMusicAtMs, getActiveKothOvertimeAtMs, getActiveLmsAtMs, totalDurationMs]
  );

  const handleTogglePlay = useCallback(() => {
    if (!isPlaying && currentMs >= totalDurationMs - 80) {
      seekToMs(0, true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [currentMs, isPlaying, seekToMs, totalDurationMs]);

  const handleRestart = useCallback(() => {
    seekToMs(0, true);
  }, [seekToMs]);

  // Resolve current HUD frame by binary search
  const activeHudFrame: ReplayHudFrame | null = useMemo(() => {
    const frames = match.hudFrames;
    if (frames.length === 0) return null;
    let lo = 0;
    let hi = frames.length - 1;
    let best = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].tMs <= currentMs) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return frames[best];
  }, [currentMs, match.hudFrames]);

  // Resolve fallback image URL if videoUrl is null
  const activeFallbackUrl = useMemo(() => {
    const frames = match.fallbackFrames;
    if (!frames || frames.length === 0) return null;
    let lo = 0;
    let hi = frames.length - 1;
    let best = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].tMs <= currentMs) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return frames[best].dataUrl;
  }, [currentMs, match.fallbackFrames]);

  const progressPct = Math.max(0, Math.min(100, (currentMs / totalDurationMs) * 100));

  return (
    <div className="absolute inset-0 z-40 bg-[#083344] select-none flex flex-col">
      {/* Recorded Video or Frame Fallback */}
      {match.videoUrl ? (
        <video
          ref={videoRef}
          src={match.videoUrl}
          playsInline
          muted
          autoPlay
          className="w-full h-full object-contain bg-[#083344]"
        />
      ) : activeFallbackUrl ? (
        <img
          src={activeFallbackUrl}
          alt="Match replay frame"
          className="w-full h-full object-contain bg-[#083344]"
        />
      ) : null}

      {/* CRT Scanlines disabled */}

      {/* Synced Top HUD */}
      {activeHudFrame && (
        <DuelHud
          matchMode={settings.matchMode}
          fighters={activeHudFrame.fighters}
          duelScore={duelScore}
          lmsPairId={activeHudFrame.lmsPairId}
          kothState={activeHudFrame.kothState}
        />
      )}

      {/* Synced LMS Dialogue Card during replay */}
      {activeHudFrame?.lmsCutsceneState && (() => {
        const role = activeHudFrame.lmsCutsceneState.line.speakerRole;
        const cardBorder =
          role === 'police' || role === 'hockey'
            ? 'border-sky-500/45'
            : role === 'kendo'
            ? 'border-blue-500/50'
            : role === 'creator'
            ? 'border-cyan-300/50'
            : role === 'creator_clone'
            ? 'border-violet-400/55'
            : role === 'dentist' || role === 'astronaut'
            ? 'border-cyan-400/55'
            : role === 'jetpack'
            ? 'border-amber-400/55'
            : role === 'carpenter' || role === 'batter'
            ? 'border-orange-400/55'
            : role === 'steelworks'
            ? 'border-sky-400/55'
            : 'border-rose-500/45';
        const avatarBorder =
          role === 'police' || role === 'hockey'
            ? 'border-sky-400/60'
            : role === 'kendo'
            ? 'border-blue-400/65'
            : role === 'creator'
            ? 'border-cyan-300/70'
            : role === 'creator_clone'
            ? 'border-violet-400/70'
            : role === 'dentist' || role === 'astronaut'
            ? 'border-cyan-400/65'
            : role === 'jetpack'
            ? 'border-amber-400/65'
            : role === 'carpenter' || role === 'batter'
            ? 'border-orange-400/65'
            : role === 'steelworks'
            ? 'border-sky-400/65'
            : 'border-rose-400/60';
        const nameText =
          role === 'police' || role === 'hockey'
            ? 'text-sky-400'
            : role === 'kendo'
            ? 'text-blue-400'
            : role === 'creator'
            ? 'text-cyan-200'
            : role === 'creator_clone'
            ? 'text-violet-300'
            : role === 'dentist' || role === 'astronaut'
            ? 'text-cyan-300'
            : role === 'jetpack'
            ? 'text-amber-300'
            : role === 'carpenter' || role === 'batter'
            ? 'text-orange-300'
            : role === 'steelworks'
            ? 'text-sky-300'
            : 'text-rose-400';

        return (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 w-[min(92%,640px)] pointer-events-none">
            <div
              className={`rounded-xl bg-slate-950/92 backdrop-blur-md border px-4 py-3 shadow-2xl ${cardBorder}`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border bg-slate-900 ${avatarBorder}`}
                >
                  <CutoutImg
                    src={activeHudFrame.lmsCutsceneState.line.speakerAvatarUrl}
                    alt={activeHudFrame.lmsCutsceneState.line.speakerName}
                    className="w-full h-full object-contain p-0.5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider ${nameText}`}
                    >
                      {activeHudFrame.lmsCutsceneState.line.speakerName}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {activeHudFrame.lmsCutsceneState.stepIndex + 1} /{' '}
                      {activeHudFrame.lmsCutsceneState.totalSteps}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-100 leading-snug">
                    “{activeHudFrame.lmsCutsceneState.line.text}”
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Synced King of the Hill Intro Cutscene Card during replay */}
      {activeHudFrame?.kothIntroState && (() => {
        const ki = activeHudFrame.kothIntroState;
        const isHill = ki.phase === 'hill';
        const isRed = ki.phase === 'red_team';
        const cardBorder = isHill
          ? 'border-purple-400/55'
          : isRed
          ? 'border-rose-500/55'
          : 'border-cyan-400/55';
        const avatarBorder = isHill
          ? 'border-purple-400/65'
          : isRed
          ? 'border-rose-400/65'
          : 'border-cyan-400/65';
        const nameText = isHill
          ? 'text-purple-300'
          : isRed
          ? 'text-rose-400'
          : 'text-cyan-300';

        return (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 w-[min(92%,650px)] pointer-events-none">
            <div
              className={`rounded-xl bg-slate-950/92 backdrop-blur-md border px-4 py-3 shadow-2xl ${cardBorder}`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border bg-slate-900 flex items-center justify-center ${avatarBorder}`}
                >
                  {ki.speakerAvatarUrl ? (
                    <CutoutImg
                      src={ki.speakerAvatarUrl}
                      alt={ki.speakerName}
                      className="w-full h-full object-contain p-0.5"
                    />
                  ) : (
                    <span className="text-xl" aria-hidden="true">👑</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`text-xs font-extrabold uppercase tracking-wider truncate ${nameText}`}>
                        {ki.speakerName}
                      </span>
                      <span className="text-slate-600 text-xs">·</span>
                      <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 truncate">
                        {ki.teamLabel}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                      {ki.stepIndex + 1} / {ki.totalSteps}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-100 leading-snug">
                    “{ki.text}”
                  </p>
                  {ki.squadNames.length > 0 && (
                    <p className="mt-1 text-[11px] font-mono text-slate-400 truncate">
                      {ki.squadNames.join(' · ')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Synced Cereal Killer Victory Caption */}
      {activeHudFrame?.cerealKillerCaptionActive && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <p className="font-creepy creepy-red-text text-xl sm:text-2xl leading-tight text-center">
            Your souls are mine.{' '}
            <span className="italic text-red-600/95 tracking-widest">*laughter*</span>
          </p>
        </div>
      )}

      {/* Top-Left Live Replay Pill */}
      <div className="absolute top-3 left-3 z-40 flex items-center gap-2 bg-slate-950/90 backdrop-blur-md border border-cyan-400/50 rounded-full px-3 py-1 shadow-lg pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
        <span className="text-[11px] font-black tracking-wider text-cyan-300 uppercase">
          Match Replay
        </span>
        <span className="text-[11px] font-mono text-slate-300">{playbackRate}x</span>
      </div>

      {/* Top-Right Quick Exit */}
      <div className="absolute top-3 right-3 z-40 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onExitReplay}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer shadow-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>Back</span>
        </button>
      </div>

      {/* Bottom Replay Transport Controls Bar */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40 w-[min(94%,740px)]">
        <div className="bg-slate-950/92 backdrop-blur-md border border-slate-700/80 ring-1 ring-cyan-500/25 rounded-xl px-3 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.8)] flex flex-col gap-1.5">
          {/* Scrubber Timeline */}
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-mono text-cyan-300 tabular-nums shrink-0 w-9 text-right">
              {formatTimeMs(currentMs)}
            </span>
            <div className="relative flex-1 flex items-center">
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden pointer-events-none">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={totalDurationMs}
                step={50}
                value={Math.min(totalDurationMs, Math.round(currentMs))}
                onChange={(e) => seekToMs(Number(e.target.value))}
                aria-label="Replay timeline"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0 w-9">
              {formatTimeMs(totalDurationMs)}
            </span>
          </div>

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{currentMs >= totalDurationMs - 80 ? 'Watch Again' : 'Play'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                title="Restart replay from 0:00"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" />
                <span>Restart</span>
              </button>

              {/* Playback Speed */}
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-md p-0.5 ml-1">
                {[0.5, 1, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackRate(spd)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                      playbackRate === spd
                        ? 'bg-slate-700 text-cyan-300 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onExitReplay}
                className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Exit Replay
              </button>
              <button
                type="button"
                onClick={onNewBattle}
                className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>New Battle</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
