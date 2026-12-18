/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Fighter, CombatEvent, ArenaSettings, SimulationState, MatchMode, SlotMultipliers } from './types/simulation';
import { INITIAL_FIGHTERS, NORDIC_SQUAD_MEMBERS, POTATO_GUY_FIGHTER } from './data/fighters';
import { soundEngine } from './services/audio';
import { ArenaCanvas } from './components/ArenaCanvas';
import { ControlsHeader } from './components/ControlsHeader';
import { TeamRosterPanel } from './components/TeamRosterPanel';
import { GuideGuyTutorialModal } from './components/GuideGuyTutorialModal';
import { ArenaBackgroundModal, UploadedArenaBackground } from './components/ArenaBackgroundModal';
import {
  SIMULATION_QUALITY_STORAGE_KEY,
  isValidSimulationQuality,
} from './utils/simulationQuality';

const GUIDE_TUTORIAL_STORAGE_KEY = 'stock_royale_guide_guy_seen_v1';
const POTATO_GUY_UNLOCKED_STORAGE_KEY = 'stock_royale_potato_guy_unlocked_v1';
const CUSTOM_BACKGROUNDS_STORAGE_KEY = 'stock_royale_custom_bgs_v1';
const ACTIVE_BACKGROUND_STORAGE_KEY = 'stock_royale_active_bg_v1';
const CUSTOM_BG_FIT_STORAGE_KEY = 'stock_royale_bg_fit_v1';

export default function App() {
  const [isPotatoGuyUnlocked, setIsPotatoGuyUnlocked] = useState<boolean>(() => {
    try {
      const savedUnlock = window.localStorage.getItem(POTATO_GUY_UNLOCKED_STORAGE_KEY);
      if (savedUnlock === '0') return false;
      return (
        savedUnlock === '1' ||
        window.localStorage.getItem(SIMULATION_QUALITY_STORAGE_KEY) === 'potato'
      );
    } catch {
      return false;
    }
  });
  const [potatoJustUnlocked, setPotatoJustUnlocked] = useState<boolean>(false);
  const isPotatoGuyUnlockedRef = useRef<boolean>(isPotatoGuyUnlocked);
  isPotatoGuyUnlockedRef.current = isPotatoGuyUnlocked;

  // Pool of stock photo fighters (including secret unlocked Potato Guy)
  const [allStockFighters, setAllStockFighters] = useState<Fighter[]>(() => {
    const base: Fighter[] = JSON.parse(JSON.stringify(INITIAL_FIGHTERS));
    try {
      const savedPotatoUnlock = window.localStorage.getItem(POTATO_GUY_UNLOCKED_STORAGE_KEY);
      if (
        savedPotatoUnlock !== '0' &&
        (savedPotatoUnlock === '1' ||
          window.localStorage.getItem(SIMULATION_QUALITY_STORAGE_KEY) === 'potato')
      ) {
        window.localStorage.setItem(POTATO_GUY_UNLOCKED_STORAGE_KEY, '1');
        base.push(JSON.parse(JSON.stringify(POTATO_GUY_FIGHTER)));
      }
    } catch {
      // Ignore storage errors
    }
    return base;
  });

  // Active match settings (defaults to 1 vs 1 mode)
  const [matchMode, setMatchMode] = useState<MatchMode>('duel_1v1');
  const [duelFighterAId, setDuelFighterAId] = useState<string>('harold');
  const [duelFighterBId, setDuelFighterBId] = useState<string>('susan');

  // Ordered 3-member squads for 3 vs 3 Tag mode (allows duplicate fighters)
  const [tagTeamAIds, setTagTeamAIds] = useState<string[]>(['harold', 'chad', 'britannia_mate']);
  const [tagTeamBIds, setTagTeamBIds] = useState<string[]>(['susan', 'dr_evelyn', 'frank_closer']);

  // Team battle rosters (allows duplicate fighters)
  const [teamBattleAIds, setTeamBattleAIds] = useState<string[]>(['harold', 'chad', 'britannia_mate']);
  const [teamBattleBIds, setTeamBattleBIds] = useState<string[]>(['susan', 'dr_evelyn', 'frank_closer']);

  // King of the Hill 3v3 active squads (allows duplicate fighters)
  const [kothTeamAIds, setKothTeamAIds] = useState<string[]>(['harold', 'chad', 'britannia_mate']);
  const [kothTeamBIds, setKothTeamBIds] = useState<string[]>(['susan', 'dr_evelyn', 'frank_closer']);

  // Per-slot Health & Damage multipliers per match mode & team
  const [slotMultipliersByMode, setSlotMultipliersByMode] = useState<{
    duel_1v1: { team_a: SlotMultipliers[]; team_b: SlotMultipliers[] };
    tag_3v3: { team_a: SlotMultipliers[]; team_b: SlotMultipliers[] };
    king_of_the_hill: { team_a: SlotMultipliers[]; team_b: SlotMultipliers[] };
    team_battle: { team_a: SlotMultipliers[]; team_b: SlotMultipliers[] };
  }>({
    duel_1v1: {
      team_a: [{ hp: 1, damage: 1 }],
      team_b: [{ hp: 1, damage: 1 }],
    },
    tag_3v3: {
      team_a: [{ hp: 1, damage: 1 }, { hp: 1, damage: 1 }, { hp: 1, damage: 1 }],
      team_b: [{ hp: 1, damage: 1 }, { hp: 1, damage: 1 }, { hp: 1, damage: 1 }],
    },
    king_of_the_hill: {
      team_a: [{ hp: 1, damage: 1 }, { hp: 1, damage: 1 }, { hp: 1, damage: 1 }],
      team_b: [{ hp: 1, damage: 1 }, { hp: 1, damage: 1 }, { hp: 1, damage: 1 }],
    },
    team_battle: {
      team_a: [{ hp: 1, damage: 1 }, { hp: 1, damage: 1 }, { hp: 1, damage: 1 }],
      team_b: [{ hp: 1, damage: 1 }, { hp: 1, damage: 1 }, { hp: 1, damage: 1 }],
    },
  });

  const [duelScore, setDuelScore] = useState<{ red: number; blue: number }>({
    red: 0,
    blue: 0,
  });

  const [isReplayMode, setIsReplayMode] = useState<boolean>(false);
  const [matchKey, setMatchKey] = useState<number>(1);
  const [replayTrigger, setReplayTrigger] = useState<number>(0);
  const [canReplayMatch, setCanReplayMatch] = useState<boolean>(false);

  const [hasSeenGuideOnLoad] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(GUIDE_TUTORIAL_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(() => !hasSeenGuideOnLoad);
  const resumeAfterGuideRef = useRef<boolean>(!hasSeenGuideOnLoad);

  const [simulationState, setSimulationState] = useState<SimulationState>(() =>
    hasSeenGuideOnLoad ? 'RUNNING' : 'PAUSED'
  );
  const [settings, setSettings] = useState<ArenaSettings>({
    matchMode: 'duel_1v1',
    simulationSpeed: 1,
    fighterFriction: 0,
    ricochetProjectiles: true,
    lmsEnabled: true,
    fighterBodyCollision: false,
    powerUpsEnabled: false,
    soundEnabled: true,
    volume: 0.5,
    crtEffect: false,
    cameraMode: false,
    dvdTrail: false,
    kothTimerSec: 90,
    kothCaptureRate: 20,
    arenaPosition: 'left',
    customBackgroundUrl: (() => {
      try {
        return window.localStorage.getItem(ACTIVE_BACKGROUND_STORAGE_KEY) || null;
      } catch {
        return null;
      }
    })(),
    customBackgroundFit: (() => {
      try {
        const saved = window.localStorage.getItem(CUSTOM_BG_FIT_STORAGE_KEY);
        return saved === 'contain' || saved === 'stretch' ? saved : 'cover';
      } catch {
        return 'cover';
      }
    })(),
    simulationQuality: (() => {
      try {
        const saved = window.localStorage.getItem(SIMULATION_QUALITY_STORAGE_KEY);
        return isValidSimulationQuality(saved) ? saved : 'balanced';
      } catch {
        return 'balanced';
      }
    })(),
  });

  // Keep settings.matchMode synced with matchMode
  useEffect(() => {
    setSettings((prev) => ({ ...prev, matchMode }));
  }, [matchMode]);

  // Construct match fighters based on current mode
  const setupFightersForMode = useCallback(
    (
      mode: MatchMode,
      fAId: string,
      fBId: string,
      pool: Fighter[] = allStockFighters,
      tAIds: string[] = tagTeamAIds,
      tBIds: string[] = tagTeamBIds,
      bAIds: string[] = teamBattleAIds,
      bBIds: string[] = teamBattleBIds,
      kAIds: string[] = kothTeamAIds,
      kBIds: string[] = kothTeamBIds,
      multOverrides?: { team_a: SlotMultipliers[]; team_b: SlotMultipliers[] }
    ) => {
      const modeKey =
        mode === 'duel_1v1' ||
        mode === 'tag_3v3' ||
        mode === 'king_of_the_hill' ||
        mode === 'team_battle'
          ? mode
          : 'team_battle';
      const activeMults = multOverrides || slotMultipliersByMode[modeKey];
      const getSlotMult = (team: 'team_a' | 'team_b', slotIdx: number): SlotMultipliers => {
        const m = activeMults?.[team]?.[slotIdx];
        const hp = Number.isFinite(m?.hp) ? Math.max(0.1, Math.min(5, m!.hp)) : 1;
        const damage = Number.isFinite(m?.damage) ? Math.max(0.1, Math.min(5, m!.damage)) : 1;
        return { hp, damage };
      };

      const expandFighterSelection = (
        base: Fighter,
        opts: {
          team: 'team_a' | 'team_b';
          slotIdx: number;
          idSuffix: string;
          x: number;
          y: number;
          vx: number;
          vy: number;
          tagOrder?: number;
          forceReserveAll?: boolean;
          unitKey: string;
        }
      ): Fighter[] => {
        const isRed = opts.team === 'team_a';
        const teamColor = isRed ? '#FF0055' : '#00F0FF';
        const slotMult = getSlotMult(opts.team, opts.slotIdx);
        const slotKey = `${opts.team}_${opts.slotIdx}`;

        if (base.id === 'nordic_guys') {
          return NORDIC_SQUAD_MEMBERS.map((member, subIdx) => {
            const scaledMaxHp = Math.max(1, Math.round(member.maxHp * slotMult.hp));
            return {
              ...JSON.parse(JSON.stringify(member)),
              id: `${member.id}_${isRed ? 'red' : 'blue'}_${opts.idSuffix}_n${subIdx}`,
              team: opts.team,
              slotKey,
              hpMultiplier: slotMult.hp,
              damageMultiplier: slotMult.damage,
              tagOrder: opts.tagOrder,
              isTagReserve: opts.forceReserveAll ? true : subIdx > 0,
              nordicUnitKey: opts.unitKey,
              nordicTagOrder: subIdx + 1,
              color: teamColor,
              x: opts.x,
              y: opts.y,
              vx: opts.vx,
              vy: opts.vy,
              maxHp: scaledMaxHp,
              hp: scaledMaxHp,
              shield: 0,
              kills: 0,
              damageDealt: 0,
              wallBounces: 0,
              isAlive: true,
              hitFlashTimer: 0,
              lastShotTime: 0,
            };
          });
        }

        const isHaniwa =
          base.id === 'haniwa_guy' || base.projectileType === 'haniwa_placeholder';
        const scaledMaxHp = Math.max(1, Math.round(base.maxHp * slotMult.hp));
        return [
          {
            ...JSON.parse(JSON.stringify(base)),
            id: `${base.id}_${isRed ? 'red' : 'blue'}${opts.idSuffix ? `_${opts.idSuffix}` : ''}`,
            team: opts.team,
            slotKey,
            hpMultiplier: slotMult.hp,
            damageMultiplier: slotMult.damage,
            tagOrder: opts.tagOrder,
            isTagReserve: opts.forceReserveAll ? true : false,
            color: teamColor,
            x: opts.x,
            y: opts.y,
            vx: isHaniwa ? 0 : opts.vx,
            vy: isHaniwa ? 0 : opts.vy,
            maxHp: scaledMaxHp,
            hp: scaledMaxHp,
            shield: 0,
            kills: 0,
            damageDealt: 0,
            wallBounces: 0,
            isAlive: true,
            hitFlashTimer: 0,
            lastShotTime: base.projectileType === 'flintlock_pistol' ? 0 : Math.random() * 0.5,
          },
        ];
      };

      if (mode === 'duel_1v1') {
        const fighterA = pool.find((f) => f.id === fAId) || pool[0];
        const fighterB = pool.find((f) => f.id === fBId) || pool[1] || pool[0];

        return [
          ...expandFighterSelection(fighterA, {
            team: 'team_a',
            slotIdx: 0,
            idSuffix: '',
            x: 60,
            y: 120,
            vx: 3.0,
            vy: 2.2,
            unitKey: 'nordic_team_a_duel_0',
          }),
          ...expandFighterSelection(fighterB, {
            team: 'team_b',
            slotIdx: 0,
            idSuffix: '',
            x: 560,
            y: 420,
            vx: -3.0,
            vy: -2.2,
            unitKey: 'nordic_team_b_duel_0',
          }),
        ];
      } else if (mode === 'tag_3v3') {
        const buildTagSquad = (ids: string[], team: 'team_a' | 'team_b') => {
          const isRed = team === 'team_a';
          const effectiveEntries = ids
            .slice(0, 3)
            .map((fid, origIdx) => ({ fid, origIdx }))
            .filter(({ fid }) => Boolean(fid && pool.some((f) => f.id === fid)));
          return effectiveEntries.flatMap(({ fid, origIdx }, idx) => {
            const base = pool.find((f) => f.id === fid) || pool[idx % pool.length];
            return expandFighterSelection(base, {
              team,
              slotIdx: origIdx,
              idSuffix: `tag_${idx}`,
              x: isRed ? 60 : 560,
              y: isRed ? 120 : 420,
              vx: isRed ? 3.0 : -3.0,
              vy: isRed ? 2.2 : -2.2,
              tagOrder: idx + 1,
              forceReserveAll: idx > 0,
              unitKey: `nordic_${team}_tag_${idx}`,
            });
          });
        };

        return [...buildTagSquad(tAIds, 'team_a'), ...buildTagSquad(tBIds, 'team_b')];
      } else if (mode === 'king_of_the_hill') {
        const buildKothSquad = (ids: string[], team: 'team_a' | 'team_b') => {
          const isRed = team === 'team_a';
          const fallbackList = isRed
            ? ['harold', 'chad', 'britannia_mate']
            : ['susan', 'dr_evelyn', 'frank_closer'];
          const effectiveIds = [0, 1, 2].map((idx) => {
            const candidate = ids[idx] || fallbackList[idx];
            return candidate && pool.some((f) => f.id === candidate)
              ? candidate
              : pool[idx % pool.length]?.id || 'harold';
          });
          return effectiveIds.flatMap((fid, idx) => {
            const base = pool.find((f) => f.id === fid) || pool[idx % pool.length];
            const angle = isRed ? -0.35 + idx * 0.35 : Math.PI + 0.35 - idx * 0.35;
            const speed = 2.85 + (Math.random() - 0.5) * 0.4;
            return expandFighterSelection(base, {
              team,
              slotIdx: idx,
              idSuffix: `koth_${idx}`,
              x: isRed ? 48 + (idx % 2) * 56 : 560 - (idx % 2) * 56,
              y: 80 + idx * 145,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              tagOrder: idx + 1,
              forceReserveAll: false,
              unitKey: `nordic_${team}_koth_${idx}`,
            });
          });
        };

        return [...buildKothSquad(kAIds, 'team_a'), ...buildKothSquad(kBIds, 'team_b')];
      } else {
        const buildBattleSquad = (ids: string[], team: 'team_a' | 'team_b') => {
          const isRed = team === 'team_a';
          const effectiveEntries = ids
            .map((fid, origIdx) => ({ fid, origIdx }))
            .filter(({ fid }) => Boolean(fid && pool.some((f) => f.id === fid)));
          return effectiveEntries.flatMap(({ fid, origIdx }, idx) => {
            const base = pool.find((f) => f.id === fid) || pool[idx % pool.length];
            const angle = isRed ? 0.3 + idx * 0.4 : Math.PI - 0.3 - idx * 0.4;
            const speed = 2.75 + (Math.random() - 0.5) * 0.45;
            return expandFighterSelection(base, {
              team,
              slotIdx: origIdx,
              idSuffix: `battle_${idx}`,
              x: isRed ? 50 + (idx % 2) * 70 : 520 - (idx % 2) * 70,
              y: 60 + (idx % 3) * 140,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              forceReserveAll: false,
              unitKey: `nordic_${team}_battle_${idx}`,
            });
          });
        };

        return [...buildBattleSquad(bAIds, 'team_a'), ...buildBattleSquad(bBIds, 'team_b')];
      }
    },
    [
      allStockFighters,
      tagTeamAIds,
      tagTeamBIds,
      teamBattleAIds,
      teamBattleBIds,
      kothTeamAIds,
      kothTeamBIds,
      slotMultipliersByMode,
    ]
  );

  const [activeFighters, setActiveFighters] = useState<Fighter[]>(() =>
    setupFightersForMode('duel_1v1', 'harold', 'susan')
  );

  const [, setCombatEvents] = useState<CombatEvent[]>([]);
  const [selectedFighterId, setSelectedFighterId] = useState<string | null>(null);
  const [betFighterId] = useState<string | null>(null);
  const [, setWinner] = useState<Fighter | null>(null);

  const [isBgModalOpen, setIsBgModalOpen] = useState(false);
  const [uploadedBackgrounds, setUploadedBackgrounds] = useState<UploadedArenaBackground[]>(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_BACKGROUNDS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [expandedArenaHeight, setExpandedArenaHeight] = useState<number | null>(null);
  const [isKothOvertimeLocked, setIsKothOvertimeLocked] = useState<boolean>(false);
  const isKothOvertimeLockedRef = useRef<boolean>(false);
  const preOvertimeSpeedRef = useRef<number | null>(null);

  // Sync sound settings with audio engine
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    soundEngine.setVolume(settings.volume);
  }, [settings.soundEnabled, settings.volume]);

  const handleCombatEvent = useCallback((event: CombatEvent) => {
    setCombatEvents((prev) => [event, ...prev.slice(0, 49)]);
  }, []);

  const previousMatchConfigRef = useRef<{
    mode: MatchMode;
    fAId: string;
    fBId: string;
    tAIds: string[];
    tBIds: string[];
    bAIds: string[];
    bBIds: string[];
  }>({
    mode: 'duel_1v1',
    fAId: 'harold',
    fBId: 'susan',
    tAIds: ['harold', 'chad', 'britannia_mate'],
    tBIds: ['susan', 'dr_evelyn', 'frank_closer'],
    bAIds: ['harold', 'chad', 'britannia_mate'],
    bBIds: ['susan', 'dr_evelyn', 'frank_closer'],
  });

  const launchMatch = useCallback(
    (
      mode: MatchMode,
      fAId: string,
      fBId: string,
      pool: Fighter[] = allStockFighters,
      tAIds: string[] = tagTeamAIds,
      tBIds: string[] = tagTeamBIds,
      bAIds: string[] = teamBattleAIds,
      bBIds: string[] = teamBattleBIds,
      kAIds: string[] = kothTeamAIds,
      kBIds: string[] = kothTeamBIds
    ) => {
      previousMatchConfigRef.current = { mode, fAId, fBId, tAIds, tBIds, bAIds, bBIds };
      setIsReplayMode(false);
      setCanReplayMatch(false);
      setMatchKey((k) => k + 1);
      soundEngine.stopBritanniaVictory();
      soundEngine.stopCerealKillerVictory();
      soundEngine.stopLmsMusic();
      soundEngine.stopDienationWinner();
      soundEngine.stopKothOvertimeMusic();
      if (isKothOvertimeLockedRef.current) {
        isKothOvertimeLockedRef.current = false;
        setIsKothOvertimeLocked(false);
        const restored = preOvertimeSpeedRef.current;
        preOvertimeSpeedRef.current = null;
        if (restored !== null) {
          setSettings((prev) =>
            prev.simulationSpeed === restored ? prev : { ...prev, simulationSpeed: restored }
          );
        }
      } else {
        preOvertimeSpeedRef.current = null;
      }
      const fresh = setupFightersForMode(mode, fAId, fBId, pool, tAIds, tBIds, bAIds, bBIds, kAIds, kBIds);
      setActiveFighters(fresh);
      setWinner(null);
      setSimulationState('RUNNING');
    },
    [setupFightersForMode, allStockFighters, tagTeamAIds, tagTeamBIds, teamBattleAIds, teamBattleBIds, kothTeamAIds, kothTeamBIds]
  );

  // Reset or Start New Battle with current configuration
  const handleReset = useCallback(() => {
    launchMatch(matchMode, duelFighterAId, duelFighterBId);
  }, [launchMatch, matchMode, duelFighterAId, duelFighterBId]);

  // Replay the exact completed match if recorded
  const handleReplay = useCallback(() => {
    if (canReplayMatch) {
      setReplayTrigger((n) => n + 1);
      return;
    }
    handleReset();
  }, [canReplayMatch, handleReset]);

  const handleGameOver = useCallback((winner: Fighter | null) => {
    setSimulationState('GAME_OVER');
    setWinner(winner);
  }, []);

  // Switch between 1v1, 3v3, Team Battle, and King of the Hill
  const handleChangeMatchMode = useCallback(
    (mode: MatchMode) => {
      setMatchMode(mode);
      launchMatch(mode, duelFighterAId, duelFighterBId);
    },
    [launchMatch, duelFighterAId, duelFighterBId]
  );

  // Update fighter assigned to a specific slot (Slot 1, Slot 2, Slot 3, etc.)
  const handleUpdateSlot = useCallback(
    (team: 'team_a' | 'team_b', slotIndex: number, newFighterId: string) => {
      if (matchMode === 'duel_1v1') {
        const nextA = team === 'team_a' ? newFighterId : duelFighterAId;
        const nextB = team === 'team_b' ? newFighterId : duelFighterBId;
        setDuelFighterAId(nextA);
        setDuelFighterBId(nextB);
        launchMatch('duel_1v1', nextA, nextB);
      } else if (matchMode === 'tag_3v3') {
        const currentIds = team === 'team_a' ? [...tagTeamAIds] : [...tagTeamBIds];
        while (currentIds.length < 3) {
          currentIds.push(allStockFighters[0]?.id || 'harold');
        }
        currentIds[slotIndex] = newFighterId;
        const finalIds = currentIds.slice(0, 3);
        const nextAIds = team === 'team_a' ? finalIds : tagTeamAIds;
        const nextBIds = team === 'team_b' ? finalIds : tagTeamBIds;
        if (team === 'team_a') {
          setTagTeamAIds(finalIds);
        } else {
          setTagTeamBIds(finalIds);
        }
        launchMatch(
          'tag_3v3',
          duelFighterAId,
          duelFighterBId,
          allStockFighters,
          nextAIds,
          nextBIds,
          teamBattleAIds,
          teamBattleBIds
        );
      } else if (matchMode === 'king_of_the_hill') {
        const currentIds = team === 'team_a' ? [...kothTeamAIds] : [...kothTeamBIds];
        while (currentIds.length < 3) {
          currentIds.push(allStockFighters[0]?.id || 'harold');
        }
        currentIds[slotIndex] = newFighterId;
        const finalIds = currentIds.slice(0, 3);
        const nextAIds = team === 'team_a' ? finalIds : kothTeamAIds;
        const nextBIds = team === 'team_b' ? finalIds : kothTeamBIds;
        if (team === 'team_a') {
          setKothTeamAIds(finalIds);
        } else {
          setKothTeamBIds(finalIds);
        }
        launchMatch(
          'king_of_the_hill',
          duelFighterAId,
          duelFighterBId,
          allStockFighters,
          tagTeamAIds,
          tagTeamBIds,
          teamBattleAIds,
          teamBattleBIds,
          nextAIds,
          nextBIds
        );
      } else {
        const currentIds = team === 'team_a' ? [...teamBattleAIds] : [...teamBattleBIds];
        currentIds[slotIndex] = newFighterId;
        const nextAIds = team === 'team_a' ? currentIds : teamBattleAIds;
        const nextBIds = team === 'team_b' ? currentIds : teamBattleBIds;
        if (team === 'team_a') {
          setTeamBattleAIds(currentIds);
        } else {
          setTeamBattleBIds(currentIds);
        }
        launchMatch(
          'team_battle',
          duelFighterAId,
          duelFighterBId,
          allStockFighters,
          tagTeamAIds,
          tagTeamBIds,
          nextAIds,
          nextBIds
        );
      }
    },
    [
      matchMode,
      duelFighterAId,
      duelFighterBId,
      tagTeamAIds,
      tagTeamBIds,
      teamBattleAIds,
      teamBattleBIds,
      kothTeamAIds,
      kothTeamBIds,
      allStockFighters,
      launchMatch,
    ]
  );

  // Update HP & Damage multiplier bars for a specific slot (applies live + persists across resets)
  const handleUpdateSlotMultiplier = useCallback(
    (team: 'team_a' | 'team_b', slotIndex: number, patch: Partial<SlotMultipliers>) => {
      const modeKey =
        matchMode === 'duel_1v1' ||
        matchMode === 'tag_3v3' ||
        matchMode === 'king_of_the_hill' ||
        matchMode === 'team_battle'
          ? matchMode
          : 'team_battle';

      const nextHpMult =
        patch.hp !== undefined ? Math.round(Math.max(0.1, Math.min(5, patch.hp)) * 10) / 10 : undefined;
      const nextDmgMult =
        patch.damage !== undefined
          ? Math.round(Math.max(0.1, Math.min(5, patch.damage)) * 10) / 10
          : undefined;

      setSlotMultipliersByMode((prev) => {
        const currentTeamList = [...prev[modeKey][team]];
        while (currentTeamList.length <= slotIndex) {
          currentTeamList.push({ hp: 1, damage: 1 });
        }
        const cur = currentTeamList[slotIndex] || { hp: 1, damage: 1 };
        currentTeamList[slotIndex] = {
          hp: nextHpMult ?? cur.hp,
          damage: nextDmgMult ?? cur.damage,
        };
        return {
          ...prev,
          [modeKey]: {
            ...prev[modeKey],
            [team]: currentTeamList,
          },
        };
      });

      const targetSlotKey = `${team}_${slotIndex}`;
      setActiveFighters((prev) =>
        prev.map((f) => {
          if (f.slotKey !== targetSlotKey) return f;
          const oldHpMult = f.hpMultiplier ?? 1;
          const baseMaxHp = oldHpMult > 0 ? f.maxHp / oldHpMult : f.maxHp;
          const effHpMult = nextHpMult ?? oldHpMult;
          const effDmgMult = nextDmgMult ?? (f.damageMultiplier ?? 1);
          const nextMaxHp = Math.max(1, Math.round(baseMaxHp * effHpMult));
          const ratio = f.isAlive ? Math.max(0, Math.min(1, f.hp / Math.max(1, f.maxHp))) : 0;
          return {
            ...f,
            maxHp: nextMaxHp,
            hp: f.isAlive ? Math.max(1, Math.round(nextMaxHp * ratio)) : 0,
            hpMultiplier: effHpMult,
            damageMultiplier: effDmgMult,
          };
        })
      );
    },
    [matchMode]
  );

  // Add member slot for Team Battle mode
  const handleAddSlot = useCallback(
    (team: 'team_a' | 'team_b') => {
      const fallbackId = allStockFighters[0]?.id || 'harold';
      const currentIds = team === 'team_a' ? [...teamBattleAIds] : [...teamBattleBIds];
      currentIds.push(fallbackId);
      const nextAIds = team === 'team_a' ? currentIds : teamBattleAIds;
      const nextBIds = team === 'team_b' ? currentIds : teamBattleBIds;
      if (team === 'team_a') {
        setTeamBattleAIds(currentIds);
      } else {
        setTeamBattleBIds(currentIds);
      }
      setSlotMultipliersByMode((prev) => ({
        ...prev,
        team_battle: {
          ...prev.team_battle,
          [team]: [...prev.team_battle[team], { hp: 1, damage: 1 }],
        },
      }));
      launchMatch(
        'team_battle',
        duelFighterAId,
        duelFighterBId,
        allStockFighters,
        tagTeamAIds,
        tagTeamBIds,
        nextAIds,
        nextBIds
      );
    },
    [
      allStockFighters,
      teamBattleAIds,
      teamBattleBIds,
      duelFighterAId,
      duelFighterBId,
      tagTeamAIds,
      tagTeamBIds,
      launchMatch,
    ]
  );

  // Remove member slot for Team Battle mode
  const handleRemoveSlot = useCallback(
    (team: 'team_a' | 'team_b', slotIndex: number) => {
      const currentIds = team === 'team_a' ? [...teamBattleAIds] : [...teamBattleBIds];
      if (currentIds.length <= 1) return;
      currentIds.splice(slotIndex, 1);
      const nextAIds = team === 'team_a' ? currentIds : teamBattleAIds;
      const nextBIds = team === 'team_b' ? currentIds : teamBattleBIds;
      if (team === 'team_a') {
        setTeamBattleAIds(currentIds);
      } else {
        setTeamBattleBIds(currentIds);
      }
      setSlotMultipliersByMode((prev) => {
        const nextTeamMults = [...prev.team_battle[team]];
        nextTeamMults.splice(slotIndex, 1);
        return {
          ...prev,
          team_battle: {
            ...prev.team_battle,
            [team]: nextTeamMults,
          },
        };
      });
      launchMatch(
        'team_battle',
        duelFighterAId,
        duelFighterBId,
        allStockFighters,
        tagTeamAIds,
        tagTeamBIds,
        nextAIds,
        nextBIds
      );
    },
    [
      teamBattleAIds,
      teamBattleBIds,
      duelFighterAId,
      duelFighterBId,
      tagTeamAIds,
      tagTeamBIds,
      allStockFighters,
      launchMatch,
    ]
  );

  // Randomize fighters for this team
  const handleRandomizeTeam = useCallback(
    (team: 'team_a' | 'team_b') => {
      if (allStockFighters.length === 0) return;
      const getRandomFighterId = () =>
        allStockFighters[Math.floor(Math.random() * allStockFighters.length)].id;

      if (matchMode === 'duel_1v1') {
        const randId = getRandomFighterId();
        const nextA = team === 'team_a' ? randId : duelFighterAId;
        const nextB = team === 'team_b' ? randId : duelFighterBId;
        setDuelFighterAId(nextA);
        setDuelFighterBId(nextB);
        launchMatch('duel_1v1', nextA, nextB);
      } else if (matchMode === 'tag_3v3') {
        const randomized = [getRandomFighterId(), getRandomFighterId(), getRandomFighterId()];
        const nextAIds = team === 'team_a' ? randomized : tagTeamAIds;
        const nextBIds = team === 'team_b' ? randomized : tagTeamBIds;
        if (team === 'team_a') {
          setTagTeamAIds(randomized);
        } else {
          setTagTeamBIds(randomized);
        }
        launchMatch(
          'tag_3v3',
          duelFighterAId,
          duelFighterBId,
          allStockFighters,
          nextAIds,
          nextBIds,
          teamBattleAIds,
          teamBattleBIds
        );
      } else if (matchMode === 'king_of_the_hill') {
        const randomized = [getRandomFighterId(), getRandomFighterId(), getRandomFighterId()];
        const nextAIds = team === 'team_a' ? randomized : kothTeamAIds;
        const nextBIds = team === 'team_b' ? randomized : kothTeamBIds;
        if (team === 'team_a') {
          setKothTeamAIds(randomized);
        } else {
          setKothTeamBIds(randomized);
        }
        launchMatch(
          'king_of_the_hill',
          duelFighterAId,
          duelFighterBId,
          allStockFighters,
          tagTeamAIds,
          tagTeamBIds,
          teamBattleAIds,
          teamBattleBIds,
          nextAIds,
          nextBIds
        );
      } else {
        const currentLen = (team === 'team_a' ? teamBattleAIds : teamBattleBIds).length || 3;
        const randomized = Array.from({ length: currentLen }, () => getRandomFighterId());
        const nextAIds = team === 'team_a' ? randomized : teamBattleAIds;
        const nextBIds = team === 'team_b' ? randomized : teamBattleBIds;
        if (team === 'team_a') {
          setTeamBattleAIds(randomized);
        } else {
          setTeamBattleBIds(randomized);
        }
        launchMatch(
          'team_battle',
          duelFighterAId,
          duelFighterBId,
          allStockFighters,
          tagTeamAIds,
          tagTeamBIds,
          nextAIds,
          nextBIds
        );
      }
    },
    [
      allStockFighters,
      matchMode,
      duelFighterAId,
      duelFighterBId,
      tagTeamAIds,
      tagTeamBIds,
      teamBattleAIds,
      teamBattleBIds,
      kothTeamAIds,
      kothTeamBIds,
      launchMatch,
    ]
  );

  // Toggle Play / Pause
  const handleTogglePlay = useCallback(() => {
    if (simulationState === 'RUNNING') {
      setSimulationState('PAUSED');
    } else {
      setSimulationState('RUNNING');
    }
  }, [simulationState]);

  const handleKothOvertimeChange = useCallback((active: boolean) => {
    if (active) {
      if (!isKothOvertimeLockedRef.current) {
        isKothOvertimeLockedRef.current = true;
        setIsKothOvertimeLocked(true);
        setSettings((prev) => {
          if (preOvertimeSpeedRef.current === null) {
            preOvertimeSpeedRef.current = prev.simulationSpeed;
          }
          return prev.simulationSpeed === 2 ? prev : { ...prev, simulationSpeed: 2 };
        });
      }
    } else if (isKothOvertimeLockedRef.current) {
      isKothOvertimeLockedRef.current = false;
      setIsKothOvertimeLocked(false);
      const restored = preOvertimeSpeedRef.current;
      preOvertimeSpeedRef.current = null;
      if (restored !== null) {
        setSettings((prev) =>
          prev.simulationSpeed === restored ? prev : { ...prev, simulationSpeed: restored }
        );
      }
    }
  }, []);

  // Update Settings
  const handleUpdateSettings = useCallback((newSettings: Partial<ArenaSettings>) => {
    if (newSettings.simulationQuality && isValidSimulationQuality(newSettings.simulationQuality)) {
      try {
        window.localStorage.setItem(SIMULATION_QUALITY_STORAGE_KEY, newSettings.simulationQuality);
      } catch {
        // Ignore storage quota errors
      }
      if (newSettings.simulationQuality === 'potato' && !isPotatoGuyUnlockedRef.current) {
        try {
          window.localStorage.setItem(POTATO_GUY_UNLOCKED_STORAGE_KEY, '1');
        } catch {
          // Ignore storage quota errors
        }
        isPotatoGuyUnlockedRef.current = true;
        setIsPotatoGuyUnlocked(true);
        setPotatoJustUnlocked(true);
        setAllStockFighters((prev) =>
          prev.some((f) => f.id === POTATO_GUY_FIGHTER.id)
            ? prev
            : [...prev, JSON.parse(JSON.stringify(POTATO_GUY_FIGHTER))]
        );
        soundEngine.playPowerUp();
      }
    }
    setSettings((prev) => {
      if (isKothOvertimeLockedRef.current && 'simulationSpeed' in newSettings) {
        const { simulationSpeed: _ignored, ...rest } = newSettings;
        return { ...prev, ...rest, simulationSpeed: 2 };
      }
      return { ...prev, ...newSettings };
    });
  }, []);

  const persistBackgroundGallery = useCallback((nextList: UploadedArenaBackground[]) => {
    try {
      window.localStorage.setItem(CUSTOM_BACKGROUNDS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore localStorage quota exceeded errors cleanly
    }
  }, []);

  const handleUploadBackgroundImages = useCallback(
    (items: UploadedArenaBackground[]) => {
      setUploadedBackgrounds((prev) => {
        const next = [...items, ...prev];
        persistBackgroundGallery(next);
        return next;
      });
    },
    [persistBackgroundGallery]
  );

  const handleSelectBackground = useCallback((dataUrl: string | null) => {
    setSettings((prev) => ({ ...prev, customBackgroundUrl: dataUrl }));
    try {
      if (dataUrl) {
        window.localStorage.setItem(ACTIVE_BACKGROUND_STORAGE_KEY, dataUrl);
      } else {
        window.localStorage.removeItem(ACTIVE_BACKGROUND_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleDeleteBackground = useCallback(
    (id: string) => {
      setUploadedBackgrounds((prev) => {
        const removed = prev.find((b) => b.id === id);
        const next = prev.filter((b) => b.id !== id);
        persistBackgroundGallery(next);
        if (removed) {
          setSettings((s) => {
            if (s.customBackgroundUrl === removed.dataUrl) {
              try {
                window.localStorage.removeItem(ACTIVE_BACKGROUND_STORAGE_KEY);
              } catch {
                // ignore
              }
              return { ...s, customBackgroundUrl: null };
            }
            return s;
          });
        }
        return next;
      });
    },
    [persistBackgroundGallery]
  );

  const handleChangeBackgroundFit = useCallback((fit: 'cover' | 'contain' | 'stretch') => {
    setSettings((prev) => ({ ...prev, customBackgroundFit: fit }));
    try {
      window.localStorage.setItem(CUSTOM_BG_FIT_STORAGE_KEY, fit);
    } catch {
      // ignore
    }
  }, []);

  const handleResetPotatoGuy = useCallback(() => {
    try {
      window.localStorage.setItem(POTATO_GUY_UNLOCKED_STORAGE_KEY, '0');
      if (window.localStorage.getItem(SIMULATION_QUALITY_STORAGE_KEY) === 'potato') {
        window.localStorage.setItem(SIMULATION_QUALITY_STORAGE_KEY, 'balanced');
      }
    } catch {
      // Ignore storage errors
    }
    isPotatoGuyUnlockedRef.current = false;
    setIsPotatoGuyUnlocked(false);
    setPotatoJustUnlocked(false);
    setSettings((prev) =>
      prev.simulationQuality === 'potato' ? { ...prev, simulationQuality: 'balanced' } : prev
    );
    setAllStockFighters((prev) => prev.filter((f) => f.id !== 'potato_guy'));
    if (duelFighterAId === 'potato_guy') setDuelFighterAId('harold');
    if (duelFighterBId === 'potato_guy') setDuelFighterBId('susan');
    setTagTeamAIds((prev) => prev.map((id) => (id === 'potato_guy' ? 'harold' : id)));
    setTagTeamBIds((prev) => prev.map((id) => (id === 'potato_guy' ? 'susan' : id)));
    setTeamBattleAIds((prev) => prev.map((id) => (id === 'potato_guy' ? 'harold' : id)));
    setTeamBattleBIds((prev) => prev.map((id) => (id === 'potato_guy' ? 'susan' : id)));
    setKothTeamAIds((prev) => prev.map((id) => (id === 'potato_guy' ? 'harold' : id)));
    setKothTeamBIds((prev) => prev.map((id) => (id === 'potato_guy' ? 'susan' : id)));
    setActiveFighters((prev) =>
      prev.map((f) =>
        f.id === 'potato_guy' || f.id.startsWith('potato_guy_')
          ? { ...JSON.parse(JSON.stringify(INITIAL_FIGHTERS[0])), team: f.team }
          : f
      )
    );
  }, [duelFighterAId, duelFighterBId]);

  const handleOpenGuide = useCallback(() => {
    resumeAfterGuideRef.current = simulationState === 'RUNNING';
    if (simulationState === 'RUNNING') {
      setSimulationState('PAUSED');
    }
    setIsGuideOpen(true);
  }, [simulationState]);

  const handleCloseGuide = useCallback(() => {
    try {
      window.localStorage.setItem(GUIDE_TUTORIAL_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors in restricted environments
    }
    setIsGuideOpen(false);
    if (resumeAfterGuideRef.current) {
      setSimulationState((prev) => (prev === 'PAUSED' ? 'RUNNING' : prev));
    }
    resumeAfterGuideRef.current = false;
  }, []);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGuideOpen) return;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleReset();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        handleUpdateSettings({ soundEnabled: !settings.soundEnabled });
      } else if (e.code === 'KeyC') {
        e.preventDefault();
        handleUpdateSettings({ cameraMode: !settings.cameraMode });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGuideOpen, handleTogglePlay, handleReset, handleUpdateSettings, settings.soundEnabled, settings.cameraMode]);

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-950 text-slate-100 font-sans select-none overflow-x-hidden">
      {/* Top Bar Header */}
      <ControlsHeader
        simulationState={simulationState}
        onTogglePlay={handleTogglePlay}
        onReset={handleReset}
        onReplay={handleReplay}
        canReplay={canReplayMatch}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onChangeMatchMode={handleChangeMatchMode}
        onOpenGuide={handleOpenGuide}
        isSpeedLocked={isKothOvertimeLocked}
      />

      {/* Main Viewport: Configurable Arena Position (Left, Right, Top, Bottom) */}
      <div
        className={`flex items-stretch relative ${
          settings.arenaPosition === 'top'
            ? 'flex-col'
            : settings.arenaPosition === 'bottom'
            ? 'flex-col-reverse'
            : settings.arenaPosition === 'right'
            ? 'flex-col sm:flex-row-reverse sm:h-[640px] shrink-0'
            : 'flex-col sm:flex-row sm:h-[640px] shrink-0'
        }`}
        style={
          (settings.arenaPosition === 'left' || settings.arenaPosition === 'right') &&
          expandedArenaHeight
            ? { height: `${expandedArenaHeight}px` }
            : undefined
        }
      >
        {/* Main Simulation Box */}
        <main
          className={`flex-1 min-w-0 relative flex flex-col ${
            settings.arenaPosition === 'top' || settings.arenaPosition === 'bottom'
              ? 'h-[580px] sm:h-[640px] shrink-0'
              : 'h-[580px] sm:h-full'
          }`}
          style={
            (settings.arenaPosition === 'top' || settings.arenaPosition === 'bottom') &&
            expandedArenaHeight
              ? { height: `${expandedArenaHeight}px` }
              : undefined
          }
        >
          <ArenaCanvas
            fighters={activeFighters}
            setFighters={setActiveFighters}
            settings={settings}
            simulationState={simulationState}
            onCombatEvent={handleCombatEvent}
            selectedFighterId={selectedFighterId}
            onSelectFighter={(id) => setSelectedFighterId(id)}
            betFighterId={betFighterId}
            duelScore={duelScore}
            onExpandedHeightChange={setExpandedArenaHeight}
            isReplayMode={isReplayMode}
            onGameOver={handleGameOver}
            matchKey={matchKey}
            replayTrigger={replayTrigger}
            onMatchEndChange={(_ended, canReplay) => setCanReplayMatch(canReplay)}
            onKothOvertimeChange={handleKothOvertimeChange}
            onNewBattle={handleReset}
          />
        </main>

        {/* Team Roster Panels (Side column for Left/Right, 2-column bar for Top/Bottom) */}
        <div
          className={
            settings.arenaPosition === 'top' || settings.arenaPosition === 'bottom'
              ? `w-full grid grid-cols-1 sm:grid-cols-2 bg-slate-900/95 sm:h-[260px] shrink-0 overflow-hidden ${
                  settings.arenaPosition === 'top'
                    ? 'border-t border-slate-800'
                    : 'border-b border-slate-800'
                }`
              : `w-full sm:w-64 md:w-72 lg:w-80 shrink-0 flex flex-col border-t sm:border-t-0 ${
                  settings.arenaPosition === 'right' ? 'sm:border-r' : 'sm:border-l'
                } border-slate-800 bg-slate-900/95 h-[480px] sm:h-full overflow-hidden`
          }
        >
          <TeamRosterPanel
            team="team_a"
            matchMode={matchMode}
            availableFighters={allStockFighters}
            selectedDuelFighterId={duelFighterAId}
            selectedSlotFighterIds={
              matchMode === 'tag_3v3'
                ? tagTeamAIds
                : matchMode === 'king_of_the_hill'
                ? kothTeamAIds
                : teamBattleAIds
            }
            slotMultipliers={
              slotMultipliersByMode[
                matchMode === 'duel_1v1' ||
                matchMode === 'tag_3v3' ||
                matchMode === 'king_of_the_hill' ||
                matchMode === 'team_battle'
                  ? matchMode
                  : 'team_battle'
              ].team_a
            }
            wins={duelScore.red}
            onUpdateSlot={(slotIndex, fid) => handleUpdateSlot('team_a', slotIndex, fid)}
            onUpdateSlotMultiplier={(slotIndex, patch) =>
              handleUpdateSlotMultiplier('team_a', slotIndex, patch)
            }
            onAddSlot={() => handleAddSlot('team_a')}
            onRemoveSlot={(slotIndex) => handleRemoveSlot('team_a', slotIndex)}
            onRandomizeTeam={() => handleRandomizeTeam('team_a')}
          />
          <TeamRosterPanel
            team="team_b"
            matchMode={matchMode}
            availableFighters={allStockFighters}
            selectedDuelFighterId={duelFighterBId}
            selectedSlotFighterIds={
              matchMode === 'tag_3v3'
                ? tagTeamBIds
                : matchMode === 'king_of_the_hill'
                ? kothTeamBIds
                : teamBattleBIds
            }
            slotMultipliers={
              slotMultipliersByMode[
                matchMode === 'duel_1v1' ||
                matchMode === 'tag_3v3' ||
                matchMode === 'king_of_the_hill' ||
                matchMode === 'team_battle'
                  ? matchMode
                  : 'team_battle'
              ].team_b
            }
            wins={duelScore.blue}
            onUpdateSlot={(slotIndex, fid) => handleUpdateSlot('team_b', slotIndex, fid)}
            onUpdateSlotMultiplier={(slotIndex, patch) =>
              handleUpdateSlotMultiplier('team_b', slotIndex, patch)
            }
            onAddSlot={() => handleAddSlot('team_b')}
            onRemoveSlot={(slotIndex) => handleRemoveSlot('team_b', slotIndex)}
            onRandomizeTeam={() => handleRandomizeTeam('team_b')}
          />
        </div>
      </div>

      {/* Guide Guy First-Load Simulation Tutorial & Arena Settings */}
      <GuideGuyTutorialModal
        isOpen={isGuideOpen}
        onClose={handleCloseGuide}
        onResetPotatoGuy={handleResetPotatoGuy}
        isPotatoGuyUnlocked={isPotatoGuyUnlocked}
        potatoJustUnlocked={potatoJustUnlocked}
        onPlayPotatoGuyNow={() => {
          setIsGuideOpen(false);
          resumeAfterGuideRef.current = false;
          setPotatoJustUnlocked(false);
          setMatchMode('duel_1v1');
          setSettings((prev) => ({ ...prev, matchMode: 'duel_1v1' }));
          setDuelFighterAId(POTATO_GUY_FIGHTER.id);
          const oppId = duelFighterBId === POTATO_GUY_FIGHTER.id ? 'harold' : duelFighterBId;
          if (oppId !== duelFighterBId) {
            setDuelFighterBId(oppId);
          }
          launchMatch('duel_1v1', POTATO_GUY_FIGHTER.id, oppId);
          setSimulationState('RUNNING');
        }}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenBackgroundModal={() => setIsBgModalOpen(true)}
      />

      {/* Arena Background Upload & Picker Modal (layered above Guide Settings) */}
      <ArenaBackgroundModal
        isOpen={isBgModalOpen}
        onClose={() => setIsBgModalOpen(false)}
        backgrounds={uploadedBackgrounds}
        activeBackgroundUrl={settings.customBackgroundUrl}
        backgroundFit={settings.customBackgroundFit}
        onUploadImages={handleUploadBackgroundImages}
        onSelectBackground={handleSelectBackground}
        onDeleteBackground={handleDeleteBackground}
        onChangeFit={handleChangeBackgroundFit}
      />
    </div>
  );
}
