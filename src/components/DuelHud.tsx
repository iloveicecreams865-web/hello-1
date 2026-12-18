import React from 'react';
import { Fighter, MatchMode } from '../types/simulation';
import { KothHudState, LmsPairId, LmsSpeakerRole } from '../types/matchReplay';
import { CutoutImg } from './CutoutImg';

interface DuelHudProps {
  matchMode: MatchMode;
  fighters: Fighter[];
  duelScore: { red: number; blue: number };
  lmsPairId?: LmsPairId | null;
  kothState?: KothHudState | null;
}

const CEREAL_KILLER_LMS_ICON = '/assets/aistudio/image_504b28f7.png';
const POLICE_GUY_LMS_ICON = '/assets/aistudio/image_b465cef5.png';

function resolveLmsIdentity(
  f: Fighter,
  lmsPairId: LmsPairId
): {
  role: LmsSpeakerRole;
  iconUrl: string;
  isHotSide: boolean;
} {
  if (lmsPairId === 'creator_vs_vengeful_thumb') {
    const isCreator =
      f.id === 'the_creator' ||
      f.id.startsWith('the_creator_') ||
      f.projectileType === 'cursor_drag';
    if (isCreator) {
      return { role: 'creator', iconUrl: f.avatarUrl, isHotSide: false };
    }
    return { role: 'vengeful_thumb', iconUrl: f.avatarUrl, isHotSide: true };
  }

  if (lmsPairId === 'creator_vs_creator') {
    if (f.team === 'team_b') {
      return { role: 'creator_clone', iconUrl: f.avatarUrl, isHotSide: false };
    }
    return { role: 'creator', iconUrl: f.avatarUrl, isHotSide: false };
  }

  if (lmsPairId === 'britannia_vs_kendo') {
    const isBritannia =
      f.id === 'britannia_mate' ||
      f.id.startsWith('britannia_mate_') ||
      f.projectileType === 'flintlock_pistol';
    if (isBritannia) {
      return { role: 'britannia', iconUrl: f.avatarUrl, isHotSide: true };
    }
    return { role: 'kendo', iconUrl: f.avatarUrl, isHotSide: false };
  }

  if (lmsPairId === 'cereal_killer_vs_dentist_guy') {
    const isCereal =
      f.projectileType !== 'tech_buzzsaw_tentacles' &&
      (f.id === 'cereal_killer' ||
        f.id.startsWith('cereal_killer_') ||
        (f.avatarUrl.includes('cereal_killer_nobg') && !f.id.startsWith('tech_cereal_killer')) ||
        f.projectileType === 'milk_gallon');
    if (isCereal) {
      return { role: 'cereal_killer', iconUrl: CEREAL_KILLER_LMS_ICON, isHotSide: true };
    }
    return { role: 'dentist', iconUrl: f.avatarUrl, isHotSide: false };
  }

  if (lmsPairId === 'astronaut_vs_jetpack') {
    const isAstronaut =
      f.id === 'astronaut_guy' ||
      f.id.startsWith('astronaut_guy_') ||
      f.projectileType === 'moon_dust' ||
      f.projectileType === 'astronaut_placeholder';
    if (isAstronaut) {
      return { role: 'astronaut', iconUrl: f.avatarUrl, isHotSide: false };
    }
    return { role: 'jetpack', iconUrl: f.avatarUrl, isHotSide: true };
  }

  if (lmsPairId === 'carpenter_vs_steelworks') {
    const isCarpenter =
      f.id === 'carpenter_guy' ||
      f.id.startsWith('carpenter_guy_') ||
      f.projectileType === 'carpenter_nail' ||
      f.avatarUrl.includes('carpenter_guy_nobg');
    if (isCarpenter) {
      return { role: 'carpenter', iconUrl: f.avatarUrl, isHotSide: true };
    }
    return { role: 'steelworks', iconUrl: f.avatarUrl, isHotSide: false };
  }

  if (lmsPairId === 'hockey_vs_batter') {
    const isBatter =
      f.id === 'batter_guy' ||
      f.id.startsWith('batter_guy_') ||
      f.projectileType === 'batter_bat' ||
      f.avatarUrl.includes('batter_guy_nobg');
    if (isBatter) {
      return { role: 'batter', iconUrl: f.avatarUrl, isHotSide: true };
    }
    return { role: 'hockey', iconUrl: f.avatarUrl, isHotSide: false };
  }

  const isCereal =
    f.projectileType !== 'tech_buzzsaw_tentacles' &&
    (f.id === 'cereal_killer' ||
      f.id.startsWith('cereal_killer_') ||
      (f.avatarUrl.includes('cereal_killer_nobg') && !f.id.startsWith('tech_cereal_killer')) ||
      f.projectileType === 'milk_gallon');
  if (isCereal) {
    return { role: 'cereal_killer', iconUrl: CEREAL_KILLER_LMS_ICON, isHotSide: true };
  }
  return { role: 'police', iconUrl: POLICE_GUY_LMS_ICON, isHotSide: false };
}

function groupSlotsForHud(
  teamFighters: Fighter[],
  respawnTimers?: Record<string, number>
): Array<{ fighter: Fighter; subOrder: number | null; totalMembers: number }> {
  const ordered = [...teamFighters].sort((a, b) => (a.tagOrder ?? 0) - (b.tagOrder ?? 0));
  const groups = new Map<string, Fighter[]>();
  ordered.forEach((f) => {
    const key = f.nordicUnitKey || f.id;
    const list = groups.get(key);
    if (list) list.push(f);
    else groups.set(key, [f]);
  });

  const slots: Array<{ fighter: Fighter; subOrder: number | null; totalMembers: number }> = [];
  groups.forEach((members) => {
    if (members.length === 1 && !members[0].nordicUnitKey) {
      slots.push({ fighter: members[0], subOrder: null, totalMembers: 1 });
      return;
    }
    const sorted = [...members].sort((a, b) => (a.nordicTagOrder ?? 99) - (b.nordicTagOrder ?? 99));
    const picked =
      sorted.find((m) => m.isAlive && !m.isTagReserve) ||
      sorted.find((m) => {
        const rem = respawnTimers?.[m.id];
        return !m.isAlive && typeof rem === 'number' && rem > 0;
      }) ||
      sorted.find((m) => m.isAlive && m.isTagReserve) ||
      sorted[sorted.length - 1];

    slots.push({
      fighter: picked,
      subOrder: picked.nordicTagOrder ?? 1,
      totalMembers: sorted.length,
    });
  });

  return slots;
}

export const DuelHud: React.FC<DuelHudProps> = ({
  matchMode,
  fighters,
  duelScore,
  lmsPairId,
  kothState,
}) => {
  // We keep only the compact, unobtrusive VS series score pill at top center for 1v1 mode
  if (matchMode === 'duel_1v1') {
    const redNordic = groupSlotsForHud(fighters.filter((f) => f.team === 'team_a')).find(
      (s) => s.subOrder !== null
    );
    const blueNordic = groupSlotsForHud(fighters.filter((f) => f.team === 'team_b')).find(
      (s) => s.subOrder !== null
    );

    return (
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-500/40 shadow-lg">
          <span className="text-[10px] font-black text-amber-400">SERIES SCORE</span>
          <span className="text-slate-600">·</span>
          <span className="text-xs font-mono font-bold text-rose-400">RED {duelScore.red}</span>
          <span className="text-slate-600">-</span>
          <span className="text-xs font-mono font-bold text-cyan-400">{duelScore.blue} BLUE</span>
        </div>
        {(redNordic || blueNordic) && (
          <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-sm px-2.5 py-0.5 rounded-md border border-sky-500/35 text-[9px] font-mono font-bold">
            {redNordic && (
              <span className="text-rose-300">
                RED NORDIC: {redNordic.fighter.name.replace(' Guy', '').toUpperCase()} {redNordic.subOrder}/{redNordic.totalMembers}
              </span>
            )}
            {redNordic && blueNordic && <span className="text-slate-600">|</span>}
            {blueNordic && (
              <span className="text-cyan-300">
                BLUE NORDIC: {blueNordic.fighter.name.replace(' Guy', '').toUpperCase()} {blueNordic.subOrder}/{blueNordic.totalMembers}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (
    matchMode === 'tag_3v3' &&
    (lmsPairId === 'cereal_killer_vs_police_guy' ||
      lmsPairId === 'creator_vs_vengeful_thumb' ||
      lmsPairId === 'creator_vs_creator' ||
      lmsPairId === 'britannia_vs_kendo' ||
      lmsPairId === 'cereal_killer_vs_dentist_guy' ||
      lmsPairId === 'astronaut_vs_jetpack' ||
      lmsPairId === 'carpenter_vs_steelworks' ||
      lmsPairId === 'hockey_vs_batter')
  ) {
    const pickFinalist = (team: 'team_a' | 'team_b') => {
      const members = fighters.filter((f) => f.team === team);
      return (
        members.find((f) => f.isAlive && !f.isTagReserve) ||
        members.find((f) => f.tagOrder === 3) ||
        members[members.length - 1]
      );
    };

    const leftFighter = pickFinalist('team_a');
    const rightFighter = pickFinalist('team_b');

    if (leftFighter && rightFighter) {
      const renderLmsSide = (f: Fighter, align: 'left' | 'right') => {
        const { role, iconUrl, isHotSide } = resolveLmsIdentity(f, lmsPairId);
        const isCereal = role === 'cereal_killer';
        const isCreator = role === 'creator';
        const isCreatorClone = role === 'creator_clone';
        const isCarpenter = role === 'carpenter';
        const isSteelworks = role === 'steelworks';
        const isBatter = role === 'batter';
        const isHockey = role === 'hockey';
        const safeMax = Math.max(1, Math.round(f.maxHp));
        const safeHp = Math.max(0, Math.round(f.hp));
        const hpPct = Math.max(0, Math.min(100, (safeHp / safeMax) * 100));
        const isEnragedSpoon = isCereal && safeHp > 0 && safeHp <= 750;
        const isKo = !f.isAlive || safeHp <= 0;
        const displayName =
          isCreatorClone && !f.name.toLowerCase().includes('clone')
            ? `${f.name} (Clone)`
            : f.name;

        const barFillGradient = isCarpenter || isBatter
          ? 'bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-300'
          : isSteelworks
          ? 'bg-gradient-to-r from-slate-400 via-sky-500 to-cyan-300'
          : isHockey
          ? 'bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-200'
          : isCreatorClone
          ? 'bg-gradient-to-r from-violet-600 via-purple-400 to-indigo-300'
          : isHotSide
          ? isEnragedSpoon
            ? 'bg-gradient-to-r from-red-700 via-rose-500 to-orange-400 animate-pulse'
            : 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-400'
          : isCreator
          ? 'bg-gradient-to-r from-slate-100 via-cyan-300 to-sky-400'
          : 'bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-300';

        const iconNode = (
          <div
            className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 border-2 bg-slate-950/95 p-1 transition-all ${
              isKo
                ? 'border-slate-700 grayscale opacity-55'
                : isCarpenter || isBatter
                ? 'border-orange-400/90 shadow-[0_0_16px_rgba(251,146,60,0.5)]'
                : isCreatorClone
                ? 'border-violet-400/90 shadow-[0_0_16px_rgba(167,139,250,0.5)]'
                : isHotSide
                ? 'border-rose-400/90 shadow-[0_0_16px_rgba(244,63,94,0.5)]'
                : isCreator
                ? 'border-cyan-300/90 shadow-[0_0_16px_rgba(103,232,249,0.5)]'
                : 'border-sky-400/90 shadow-[0_0_16px_rgba(56,189,248,0.5)]'
            }`}
          >
            <CutoutImg
              src={iconUrl}
              alt={displayName}
              className="w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]"
            />
            {isKo && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/65 text-[10px] font-black tracking-wider text-rose-400">
                KO
              </div>
            )}
          </div>
        );

        const barNode = (
          <div className="flex-1 min-w-0">
            <div
              className={`flex items-baseline justify-between gap-2 mb-1 ${
                align === 'right' ? 'flex-row-reverse' : ''
              }`}
            >
              <span
                className={`text-[11px] sm:text-xs font-black uppercase tracking-wider truncate ${
                  isCarpenter || isBatter
                    ? 'text-orange-300'
                    : isCreatorClone
                    ? 'text-violet-300'
                    : isHotSide
                    ? 'text-rose-300'
                    : isCreator
                    ? 'text-cyan-200'
                    : 'text-sky-300'
                }`}
              >
                {displayName}
              </span>
              <span className="text-[11px] sm:text-xs font-mono font-bold text-white tabular-nums shrink-0 drop-shadow">
                {safeHp}
                <span className="text-slate-400 font-normal"> / {safeMax}</span>
              </span>
            </div>

            <div
              className={`relative h-3.5 sm:h-4 w-full rounded-md bg-slate-950/90 border overflow-hidden shadow-inner ${
                isCarpenter || isBatter
                  ? 'border-orange-500/45'
                  : isCreatorClone
                  ? 'border-violet-400/45'
                  : isHotSide
                  ? 'border-rose-500/45'
                  : isCreator
                  ? 'border-cyan-300/45'
                  : 'border-sky-500/45'
              }`}
            >
              {/* Subtle damage-catchup trail bar */}
              <div
                className={`absolute inset-y-0 ${
                  align === 'left' ? 'left-0' : 'right-0'
                } bg-white/35 transition-[width] duration-500 ease-out`}
                style={{ width: `${hpPct}%` }}
              />
              {/* Main vibrant health bar fill */}
              <div
                className={`absolute inset-y-0 ${
                  align === 'left' ? 'left-0' : 'right-0'
                } ${barFillGradient} transition-[width] duration-150 ease-out`}
                style={{ width: `${hpPct}%` }}
              />
              {/* Top specular sheen + subtle quarter notches */}
              <div className="absolute inset-x-0 top-0 h-[38%] bg-white/15 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/4 w-px bg-black/25 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-black/30 pointer-events-none" />
              <div className="absolute inset-y-0 left-3/4 w-px bg-black/25 pointer-events-none" />
            </div>
          </div>
        );

        return (
          <div
            className={`flex items-center gap-2.5 flex-1 min-w-0 ${
              align === 'right' ? 'flex-row-reverse' : ''
            }`}
          >
            {iconNode}
            {barNode}
          </div>
        );
      };

      return (
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(86%,780px)] pointer-events-none select-none">
          <div className="flex items-center gap-2.5 sm:gap-3.5 bg-slate-950/85 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700/75 shadow-[0_10px_28px_rgba(0,0,0,0.7)]">
            {renderLmsSide(leftFighter, 'left')}

            <div className="shrink-0 flex flex-col items-center justify-center px-2 py-1 rounded-lg bg-slate-900/95 border border-purple-400/45 shadow-[0_0_16px_rgba(168,85,247,0.35)]">
              <span className="text-[10px] sm:text-[11px] font-black tracking-[0.18em] leading-none text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-purple-300 to-rose-400">
                LMS
              </span>
              <span className="text-[8px] font-mono text-slate-400 leading-none mt-1">
                {lmsPairId === 'creator_vs_creator' ? '0 DMG' : 'FINAL'}
              </span>
            </div>

            {renderLmsSide(rightFighter, 'right')}
          </div>
        </div>
      );
    }
  }

  if (matchMode === 'tag_3v3') {
    const teamA = groupSlotsForHud(fighters.filter((f) => f.team === 'team_a'));
    const teamB = groupSlotsForHud(fighters.filter((f) => f.team === 'team_b'));

    const renderSlot = (
      slot: { fighter: Fighter; subOrder: number | null; totalMembers: number },
      isRed: boolean
    ) => {
      const f = slot.fighter;
      const isActive = f.isAlive && !f.isTagReserve;
      const isEliminated = !f.isAlive;
      return (
        <div
          key={f.nordicUnitKey || f.id}
          className={`relative w-7 h-7 rounded-md overflow-hidden border transition-all ${
            isEliminated
              ? 'border-slate-800 bg-slate-950/90 opacity-35 grayscale'
              : isActive
              ? isRed
                ? 'border-rose-400 bg-rose-950/60 ring-1 ring-rose-400/80 scale-105 shadow-md'
                : 'border-cyan-400 bg-cyan-950/60 ring-1 ring-cyan-400/80 scale-105 shadow-md'
              : 'border-slate-700/80 bg-slate-900/80 opacity-75'
          }`}
          title={
            slot.subOrder !== null
              ? `Nordic Guys — ${f.name} (${slot.subOrder}/${slot.totalMembers})`
              : f.name
          }
        >
          <CutoutImg
            src={f.avatarUrl}
            alt={f.name}
            className="w-full h-full object-contain p-0.5"
          />
          {slot.subOrder !== null && !isEliminated && (
            <div className="absolute bottom-0 right-0 px-0.5 bg-slate-950/90 text-[7px] font-mono font-black leading-tight text-sky-300 rounded-tl">
              {slot.subOrder}/{slot.totalMembers}
            </div>
          )}
          {isEliminated && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-[9px] font-black text-rose-500">
              KO
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none">
        <div className="flex items-center gap-2 bg-slate-950/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-amber-500/45 shadow-lg">
          <div className="flex items-center gap-1">
            {teamA.map((s) => renderSlot(s, true))}
          </div>
          <div className="px-1.5 text-center">
            <div className="text-[9px] font-black tracking-wider text-amber-400 leading-none">
              3 VS 3
            </div>
            <div className="text-[8px] font-mono text-slate-400 leading-tight mt-0.5">
              TAG
            </div>
          </div>
          <div className="flex items-center gap-1">
            {teamB.map((s) => renderSlot(s, false))}
          </div>
        </div>
      </div>
    );
  }

  if (matchMode === 'king_of_the_hill') {
    const teamA = groupSlotsForHud(
      fighters.filter((f) => f.team === 'team_a'),
      kothState?.respawnTimers
    );
    const teamB = groupSlotsForHud(
      fighters.filter((f) => f.team === 'team_b'),
      kothState?.respawnTimers
    );
    const redPct = Math.max(0, Math.min(100, kothState?.redProgress ?? 0));
    const bluePct = Math.max(0, Math.min(100, kothState?.blueProgress ?? 0));
    const redRate = kothState?.redRate ?? 0;
    const blueRate = kothState?.blueRate ?? 0;
    const baseRate = kothState?.baseCaptureRate ?? 20;
    const showSlowDecimal =
      baseRate < 2 || (redRate > 0 && redRate < 2) || (blueRate > 0 && blueRate < 2);
    const formatPct = (pct: number) =>
      showSlowDecimal && pct < 100 ? pct.toFixed(1) : String(Math.floor(pct));
    const formatRate = (rate: number) => String(Number(rate.toFixed(2)));
    const timeSec = Math.max(0, kothState?.timeRemainingSec ?? 90);
    const mins = Math.floor(timeSec / 60);
    const secs = Math.floor(timeSec % 60);
    const timerStr = `${mins}:${secs.toString().padStart(2, '0')}`;
    const zoneStatus = kothState?.zoneStatus ?? 'neutral';
    const isContested = zoneStatus === 'contested';
    const isOvertime = Boolean(kothState?.overtime);

    const renderKothSlot = (
      slot: { fighter: Fighter; subOrder: number | null; totalMembers: number },
      isRed: boolean
    ) => {
      const f = slot.fighter;
      const respawnRem = kothState?.respawnTimers?.[f.id];
      const isRespawning = !f.isAlive && typeof respawnRem === 'number' && respawnRem > 0;
      const isDeadFinal = !f.isAlive && !isRespawning;
      const hpPct = f.isAlive ? Math.max(0, Math.min(100, (f.hp / Math.max(1, f.maxHp)) * 100)) : 0;

      return (
        <div
          key={f.nordicUnitKey || f.id}
          className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-md overflow-hidden border transition-all ${
            isDeadFinal
              ? 'border-slate-800 bg-slate-950/90 opacity-35 grayscale'
              : isRespawning
              ? 'border-amber-500/60 bg-slate-950/95'
              : isRed
              ? 'border-rose-400/80 bg-rose-950/50 shadow-sm'
              : 'border-cyan-400/80 bg-cyan-950/50 shadow-sm'
          }`}
          title={
            slot.subOrder !== null
              ? `Nordic Guys — ${f.name} (${slot.subOrder}/${slot.totalMembers})`
              : f.name
          }
        >
          <CutoutImg
            src={f.avatarUrl}
            alt={f.name}
            className={`w-full h-full object-contain p-0.5 ${isRespawning ? 'opacity-30 grayscale' : ''}`}
          />
          {slot.subOrder !== null && !isDeadFinal && (
            <div className="absolute top-0 right-0 px-0.5 bg-slate-950/90 text-[7px] font-mono font-black leading-tight text-sky-300 rounded-bl">
              {slot.subOrder}/{slot.totalMembers}
            </div>
          )}
          {f.isAlive && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-950/90">
              <div
                className={`h-full transition-[width] duration-100 ${
                  isRed ? 'bg-rose-400' : 'bg-cyan-400'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          )}
          {isRespawning && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-[9px] font-mono font-black text-amber-300 tabular-nums">
              {respawnRem.toFixed(1)}s
            </div>
          )}
          {isDeadFinal && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[8px] font-black text-rose-500">
              KO
            </div>
          )}
        </div>
      );
    };

    const statusLabel = kothState?.winnerTeam
      ? kothState.winnerTeam === 'team_a'
        ? 'RED WINS!'
        : 'BLUE WINS!'
      : isContested
      ? 'CONTESTED · 0%/s'
      : zoneStatus === 'team_a'
      ? `RED +${formatRate(redRate)}%/s`
      : zoneStatus === 'team_b'
      ? `BLUE +${formatRate(blueRate)}%/s`
      : isOvertime
      ? 'FIRST TO 100%'
      : 'CAPTURE THE HILL';

    const statusColor = kothState?.winnerTeam
      ? kothState.winnerTeam === 'team_a'
        ? 'text-rose-300'
        : 'text-cyan-300'
      : isContested
      ? 'text-amber-300 animate-pulse'
      : zoneStatus === 'team_a'
      ? 'text-rose-300'
      : zoneStatus === 'team_b'
      ? 'text-cyan-300'
      : isOvertime
      ? 'text-amber-300'
      : 'text-slate-400';

    return (
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(92%,760px)] pointer-events-none select-none">
        <div
          className={`flex items-center gap-2 sm:gap-3 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border shadow-[0_10px_28px_rgba(0,0,0,0.7)] transition-colors ${
            isContested || (isOvertime && !kothState?.winnerTeam)
              ? 'border-amber-400/75 shadow-[0_0_22px_rgba(251,191,36,0.28)]'
              : 'border-violet-500/45'
          }`}
        >
          {/* Team Red Slots + Capture Bar */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="flex items-center gap-1 shrink-0">
              {teamA.map((f) => renderKothSlot(f, true))}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-1 mb-0.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                  RED
                </span>
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  {isContested ? (
                    <span className="text-[9px] font-mono font-bold text-amber-300">0%/s</span>
                  ) : redRate > 0 ? (
                    <span className="text-[9px] font-mono font-bold text-rose-300">
                      +{formatRate(redRate)}%/s
                    </span>
                  ) : null}
                  <span className="text-[11px] font-mono font-black text-white">
                    {formatPct(redPct)}%
                  </span>
                </div>
              </div>
              <div
                className={`h-2.5 w-full rounded bg-slate-900 border overflow-hidden ${
                  isContested ? 'border-amber-500/50' : 'border-rose-500/40'
                }`}
              >
                <div
                  className="h-full bg-gradient-to-r from-rose-600 via-pink-500 to-amber-400 transition-[width] duration-100"
                  style={{ width: `${redPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center Match Timer + Zone Status */}
          <div
            className={`shrink-0 flex flex-col items-center justify-center px-2.5 py-0.5 rounded-lg bg-slate-900/95 border min-w-[114px] ${
              isContested || (isOvertime && !kothState?.winnerTeam)
                ? 'border-amber-400/70'
                : 'border-violet-400/40'
            }`}
          >
            <div
              className={`text-sm font-mono font-black leading-none tabular-nums ${
                isOvertime
                  ? 'text-amber-300 animate-pulse'
                  : timeSec <= 15
                  ? 'text-rose-400 animate-pulse'
                  : 'text-white'
              }`}
            >
              {isOvertime ? 'OVERTIME' : timerStr}
            </div>
            <div className={`text-[8px] font-black uppercase tracking-wider mt-1 leading-none ${statusColor}`}>
              {statusLabel}
            </div>
          </div>

          {/* Blue Capture Bar + Team Blue Slots */}
          <div className="flex items-center gap-2 flex-1 min-w-0 flex-row-reverse">
            <div className="flex items-center gap-1 shrink-0">
              {teamB.map((f) => renderKothSlot(f, false))}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-1 mb-0.5 flex-row-reverse">
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
                  BLUE
                </span>
                <div className="flex items-baseline gap-1.5 tabular-nums flex-row-reverse">
                  {isContested ? (
                    <span className="text-[9px] font-mono font-bold text-amber-300">0%/s</span>
                  ) : blueRate > 0 ? (
                    <span className="text-[9px] font-mono font-bold text-cyan-300">
                      +{formatRate(blueRate)}%/s
                    </span>
                  ) : null}
                  <span className="text-[11px] font-mono font-black text-white">
                    {formatPct(bluePct)}%
                  </span>
                </div>
              </div>
              <div
                className={`h-2.5 w-full rounded bg-slate-900 border overflow-hidden flex justify-end ${
                  isContested ? 'border-amber-500/50' : 'border-cyan-500/40'
                }`}
              >
                <div
                  className="h-full bg-gradient-to-l from-cyan-500 via-sky-400 to-emerald-300 transition-[width] duration-100"
                  style={{ width: `${bluePct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
