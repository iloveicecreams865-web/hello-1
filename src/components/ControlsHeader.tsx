import React from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Zap, Swords, Users, Repeat, HelpCircle, Crown, Timer, Gauge, Lock, Video } from 'lucide-react';
import { SimulationState, ArenaSettings, MatchMode } from '../types/simulation';

interface ControlsHeaderProps {
  simulationState: SimulationState;
  onTogglePlay: () => void;
  onReset: () => void;
  onReplay?: () => void;
  canReplay?: boolean;
  settings: ArenaSettings;
  onUpdateSettings: (newSettings: Partial<ArenaSettings>) => void;
  onChangeMatchMode: (mode: MatchMode) => void;
  onOpenGuide?: () => void;
  isSpeedLocked?: boolean;
}

export const ControlsHeader: React.FC<ControlsHeaderProps> = ({
  simulationState,
  onTogglePlay,
  onReset,
  onReplay,
  canReplay = false,
  settings,
  onUpdateSettings,
  onChangeMatchMode,
  onOpenGuide,
  isSpeedLocked = false,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-md sticky top-0 z-30">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-1.5 w-full">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-3">
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />
            Stock Royale
          </span>
          <span className="text-xs text-slate-400 hidden sm:inline font-mono">
            DVD Screensaver Battle
          </span>
        </div>

        {/* Direct 1v1 / 3v3 / Team Mode Switcher */}
        <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => onChangeMatchMode('duel_1v1')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              settings.matchMode === 'duel_1v1'
                ? 'bg-pink-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>1 vs 1</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMatchMode('tag_3v3')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              settings.matchMode === 'tag_3v3'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>3 vs 3</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMatchMode('team_battle')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              settings.matchMode === 'team_battle'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Team Battle</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMatchMode('king_of_the_hill')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              settings.matchMode === 'king_of_the_hill'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>King of the Hill</span>
          </button>
        </div>

        {/* Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {(canReplay || simulationState === 'GAME_OVER') && (
              <button
                type="button"
                onClick={onReplay || onReset}
                className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 active:scale-95 rounded-lg border border-cyan-300 transition-all shadow-[0_0_16px_rgba(34,211,238,0.4)] whitespace-nowrap shrink-0 cursor-pointer"
                title="Replay the completed match"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Replay Match</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-2 px-3.5 py-1 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-500 active:scale-95 rounded-lg transition-all shadow-md whitespace-nowrap shrink-0 cursor-pointer"
              title="Start a new battle"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Battle</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub-bar: Simulation Controls Toolbar */}
      <div className="border-t border-slate-800/80 bg-slate-950/70 px-4 py-1">
          <div className="w-full flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Play/Pause & Speed */}
              <div className="flex items-center gap-2">
                <button
                  onClick={simulationState === 'GAME_OVER' ? (onReplay || onReset) : onTogglePlay}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                    simulationState === 'RUNNING'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm'
                  }`}
                >
                  {simulationState === 'RUNNING' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{simulationState === 'GAME_OVER' ? 'Replay' : 'Start Simulation'}</span>
                    </>
                  )}
                </button>

                {(canReplay || simulationState === 'GAME_OVER') && (
                  <button
                    onClick={onReplay || onReset}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 transition-all cursor-pointer shadow-sm"
                    title="Replay the completed match"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay Match</span>
                  </button>
                )}

                {/* Speed segmented control */}
                <div
                  className={`flex items-center rounded-md p-0.5 border ${
                    isSpeedLocked
                      ? 'bg-amber-950/40 border-amber-500/60'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                  title={
                    isSpeedLocked
                      ? 'Speed is forced to 2x during Overtime until match end'
                      : 'Simulation speed'
                  }
                >
                  {[0.5, 1, 2, 3].map((speed) => {
                    const isForcedTwo = isSpeedLocked && speed === 2;
                    const isActive = isSpeedLocked ? speed === 2 : settings.simulationSpeed === speed;
                    return (
                      <button
                        key={speed}
                        type="button"
                        disabled={isSpeedLocked}
                        onClick={() => {
                          if (!isSpeedLocked) {
                            onUpdateSettings({ simulationSpeed: speed });
                          }
                        }}
                        className={`px-2 py-1 rounded text-[11px] font-mono transition-colors flex items-center gap-1 ${
                          isSpeedLocked
                            ? isForcedTwo
                              ? 'bg-amber-500 text-slate-950 font-black cursor-not-allowed shadow-sm'
                              : 'text-slate-600 opacity-45 cursor-not-allowed'
                            : isActive
                            ? 'bg-slate-700 text-white font-bold cursor-pointer'
                            : 'text-slate-400 hover:text-slate-200 cursor-pointer'
                        }`}
                      >
                        {isForcedTwo && <Lock className="w-2.5 h-2.5 shrink-0" />}
                        <span>{speed}x</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Simulation Toggles */}
              <div className="flex flex-wrap items-center gap-2 text-slate-300">
                {/* Ricochet toggle */}
                <button
                  onClick={() => onUpdateSettings({ ricochetProjectiles: !settings.ricochetProjectiles })}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    settings.ricochetProjectiles
                      ? 'border-cyan-500/60 bg-cyan-950/40 text-cyan-300'
                      : 'border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Projectiles bounce off walls like DVD screensavers"
                >
                  <Zap className="w-3 h-3" />
                  <span>Wall Ricochets</span>
                </button>

                {/* LMS toggle */}
                <button
                  onClick={() => onUpdateSettings({ lmsEnabled: !settings.lmsEnabled })}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    settings.lmsEnabled
                      ? 'border-rose-500/60 bg-rose-950/40 text-rose-300'
                      : 'border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Trigger special Last Man Standing (LMS) events when specific fighters meet as the final slot in 3 vs 3"
                >
                  <Swords className="w-3 h-3" />
                  <span>Toggle LMS</span>
                </button>

                {/* Body collision toggle */}
                <button
                  onClick={() => onUpdateSettings({ fighterBodyCollision: !settings.fighterBodyCollision })}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors ${
                    settings.fighterBodyCollision
                      ? 'border-purple-500/60 bg-purple-950/40 text-purple-300'
                      : 'border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Stock fighters bounce when colliding with each other"
                >
                  <span>Body Bouncing</span>
                </button>

                {/* Spectator Camera Mode toggle */}
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ cameraMode: !settings.cameraMode })}
                  aria-pressed={settings.cameraMode}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    settings.cameraMode
                      ? 'border-sky-400/70 bg-sky-950/50 text-sky-200 shadow-[0_0_10px_rgba(56,189,248,0.2)]'
                      : 'border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Camera Mode (C) — slowly follows the fighters while keeping the whole arena in view (click a fighter to focus)"
                >
                  <Video className="w-3 h-3" />
                  <span>Camera Mode</span>
                </button>



                {/* Sound toggle */}
                <button
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors ${
                    settings.soundEnabled
                      ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                      : 'border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Synthesized Audio Effects"
                >
                  {settings.soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  <span>Audio</span>
                </button>

                {/* Guide Guy Tutorial & Settings Button */}
                {onOpenGuide && (
                  <button
                    type="button"
                    onClick={onOpenGuide}
                    className="flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700/80 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Open Guide Guy tutorial & Arena Settings"
                  >
                    <HelpCircle className="w-3 h-3 text-cyan-400" />
                    <span>Guide / Settings</span>
                  </button>
                )}
              </div>
          </div>
      </div>

      {/* King of the Hill Rules Customization Bar */}
      {settings.matchMode === 'king_of_the_hill' && (
        <div className="border-t border-violet-500/25 bg-violet-950/20 px-4 py-1.5">
          <div className="w-full flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
            <div className="flex items-center gap-2 text-violet-300 font-bold uppercase tracking-wider text-[11px] shrink-0">
              <Crown className="w-3.5 h-3.5 text-violet-400" />
              <span>Hill Rules</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 flex-1 justify-end sm:justify-start">
              {/* Match Timer Customizer */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 text-slate-300 font-medium">
                  <Timer className="w-3.5 h-3.5 text-violet-400" />
                  <span>Timer:</span>
                </span>
                <div className="flex items-center bg-slate-900 border border-slate-800 rounded-md p-0.5">
                  {[30, 60, 90, 120, 180].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateSettings({ kothTimerSec: sec })}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                        settings.kothTimerSec === sec
                          ? 'bg-violet-600 text-white font-bold shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={15}
                  max={300}
                  step={5}
                  value={settings.kothTimerSec}
                  onChange={(e) => onUpdateSettings({ kothTimerSec: Number(e.target.value) })}
                  aria-label="King of the Hill timer duration in seconds"
                  className="w-24 sm:w-28 accent-violet-500 cursor-pointer"
                />
                <span className="font-mono text-[11px] font-bold text-violet-200 min-w-[42px] text-right">
                  {Math.floor(settings.kothTimerSec / 60)}:
                  {String(settings.kothTimerSec % 60).padStart(2, '0')}
                </span>
              </div>

              {/* Capture Rate Customizer */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 text-slate-300 font-medium">
                  <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Capture Rate:</span>
                </span>
                <div className="flex items-center flex-wrap bg-slate-900 border border-slate-800 rounded-md p-0.5">
                  {[0.1, 0.5, 1, 5, 10, 20, 35, 50].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => onUpdateSettings({ kothCaptureRate: rate })}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                        Math.abs(settings.kothCaptureRate - rate) < 0.001
                          ? 'bg-cyan-600 text-white font-bold shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {rate}%/s
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={60}
                  step={0.1}
                  value={Math.min(60, Math.max(0.1, settings.kothCaptureRate))}
                  onChange={(e) =>
                    onUpdateSettings({
                      kothCaptureRate: Math.round(Number(e.target.value) * 100) / 100,
                    })
                  }
                  aria-label="King of the Hill base capture rate percent per second"
                  className="w-24 sm:w-28 accent-cyan-400 cursor-pointer"
                />
                <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5">
                  <input
                    type="number"
                    min={0.1}
                    max={100}
                    step={0.1}
                    value={settings.kothCaptureRate}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      if (Number.isFinite(raw) && raw > 0) {
                        const clamped = Math.min(100, Math.max(0.1, Math.round(raw * 100) / 100));
                        onUpdateSettings({ kothCaptureRate: clamped });
                      }
                    }}
                    aria-label="Exact capture rate percent per second"
                    className="w-12 bg-transparent text-[11px] font-mono font-bold text-cyan-200 focus:outline-none text-right"
                  />
                  <span className="font-mono text-[10px] text-cyan-400">%/s</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap">
                  (+
                  {Number(
                    (settings.kothCaptureRate >= 3
                      ? Math.round(settings.kothCaptureRate / 3)
                      : Math.max(0.05, Math.round((settings.kothCaptureRate / 3) * 20) / 20)
                    ).toFixed(2)
                  )}
                  /ally · Contested: 0%/s)
                </span>
              </div>

              {(settings.kothTimerSec !== 90 || settings.kothCaptureRate !== 20) && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ kothTimerSec: 90, kothCaptureRate: 20 })}
                  className="px-2 py-0.5 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Reset Hill Rules to 90s timer and 20%/s capture rate"
                >
                  Reset Defaults
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
