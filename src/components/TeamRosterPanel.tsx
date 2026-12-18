import React, { useMemo, useState } from 'react';
import { Fighter, MatchMode, SlotMultipliers } from '../types/simulation';
import { Shuffle, ChevronDown, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { CutoutImg } from './CutoutImg';
import { getFighterCategory, groupAndSortFighters, NORDIC_SQUAD_MEMBERS } from '../data/fighters';

interface TeamRosterPanelProps {
  team: 'team_a' | 'team_b';
  matchMode: MatchMode;
  availableFighters: Fighter[];
  selectedDuelFighterId: string;
  selectedSlotFighterIds: string[];
  slotMultipliers?: SlotMultipliers[];
  wins: number;
  onUpdateSlot: (slotIndex: number, fighterId: string) => void;
  onUpdateSlotMultiplier?: (slotIndex: number, patch: Partial<SlotMultipliers>) => void;
  onAddSlot?: () => void;
  onRemoveSlot?: (slotIndex: number) => void;
  onRandomizeTeam?: () => void;
}

export const TeamRosterPanel: React.FC<TeamRosterPanelProps> = ({
  team,
  matchMode,
  availableFighters,
  selectedDuelFighterId,
  selectedSlotFighterIds = [],
  slotMultipliers = [],
  wins,
  onUpdateSlot,
  onUpdateSlotMultiplier,
  onAddSlot,
  onRemoveSlot,
  onRandomizeTeam,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'main' | 'boss' | 'misc' | 'custom'>('all');
  const isRed = team === 'team_a';
  const teamLabel = isRed ? 'Team 1' : 'Team 2';
  const colorLabel = isRed ? 'Red' : 'Blue';

  const { mainFighters, bossFighters, miscFighters, customFighters } = useMemo(
    () => groupAndSortFighters(availableFighters),
    [availableFighters]
  );

  const effectiveCategoryFilter =
    categoryFilter === 'custom' && customFighters.length === 0 ? 'all' : categoryFilter;

  // Determine active slots to display
  let slotIds: string[] = [];
  if (matchMode === 'duel_1v1') {
    slotIds = [selectedDuelFighterId || availableFighters[0]?.id || 'harold'];
  } else if (matchMode === 'tag_3v3' || matchMode === 'king_of_the_hill') {
    // Exactly 3 slots for 3 vs 3 & King of the Hill
    slotIds = [
      selectedSlotFighterIds[0] || availableFighters[0]?.id || 'harold',
      selectedSlotFighterIds[1] || availableFighters[1]?.id || availableFighters[0]?.id || 'susan',
      selectedSlotFighterIds[2] || availableFighters[2]?.id || availableFighters[0]?.id || 'chad',
    ];
  } else {
    // team_battle: minimum 1 slot, default 3
    slotIds = selectedSlotFighterIds.length > 0 ? selectedSlotFighterIds : ['harold', 'chad', 'britannia_mate'];
  }

  const getSlotRoleLabel = (index: number) => {
    if (matchMode === 'duel_1v1') return 'Duelist';
    if (matchMode === 'tag_3v3') {
      if (index === 0) return 'Starter (Active)';
      if (index === 1) return 'Tag-in #1';
      return 'Tag-in #2';
    }
    if (matchMode === 'king_of_the_hill') {
      return `Hill Squad #${index + 1}`;
    }
    return `Member ${index + 1}`;
  };

  return (
    <aside
      className={`w-full flex-1 min-h-0 flex flex-col bg-slate-900/95 backdrop-blur-sm overflow-hidden ${
        isRed ? 'border-b border-rose-500/30' : 'border-t border-cyan-500/20'
      }`}
    >
      {/* Team Header */}
      <div
        className={`px-3 py-2 border-b flex items-center justify-between shrink-0 ${
          isRed
            ? 'border-rose-500/25 bg-rose-950/30'
            : 'border-cyan-500/25 bg-cyan-950/30'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isRed ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-cyan-400 shadow-[0_0_8px_#00F0FF]'
            }`}
          />
          <div className="min-w-0">
            <h2
              className={`text-xs font-black uppercase tracking-wider truncate ${
                isRed ? 'text-rose-400' : 'text-cyan-400'
              }`}
            >
              {teamLabel} ({colorLabel})
            </h2>
            <p className="text-[10px] text-slate-400 font-mono leading-tight">
              {matchMode === 'duel_1v1'
                ? '1 vs 1 Fighter'
                : matchMode === 'tag_3v3'
                ? '3 vs 3 Tag Slots'
                : matchMode === 'king_of_the_hill'
                ? '3v3 King of the Hill'
                : `Team Battle (${slotIds.length})`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onRandomizeTeam && (
            <button
              type="button"
              onClick={onRandomizeTeam}
              title="Randomize fighters for this team"
              className="p-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700/60"
            >
              <Shuffle className="w-3 h-3" />
            </button>
          )}

          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
              isRed
                ? 'bg-rose-950/80 border-rose-500/30 text-rose-300'
                : 'bg-cyan-950/80 border-cyan-500/30 text-cyan-300'
            }`}
          >
            {wins} W
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className={`px-2 py-1 border-b flex items-center gap-1 flex-wrap shrink-0 bg-slate-950/60 ${
          isRed ? 'border-rose-500/20' : 'border-cyan-500/20'
        }`}
      >
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'main', label: 'Main Fighters' },
            { id: 'boss', label: 'Boss' },
            { id: 'misc', label: 'Misc' },
            ...(customFighters.length > 0 ? [{ id: 'custom' as const, label: 'Custom' }] : []),
          ] as const
        ).map((tab) => {
          const isActive = effectiveCategoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                isActive
                  ? isRed
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Slots List: Slot 1, Slot 2, Slot 3 */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {slotIds.map((fighterId, slotIndex) => {
          const currentFighter =
            availableFighters.find((f) => f.id === fighterId) || availableFighters[0];
          const slotMult = slotMultipliers[slotIndex] || { hp: 1, damage: 1 };
          const hpMult = Number.isFinite(slotMult.hp) ? slotMult.hp : 1;
          const dmgMult = Number.isFinite(slotMult.damage) ? slotMult.damage : 1;

          return (
            <div
              key={`${slotIndex}_${currentFighter.id}`}
              className={`p-2 rounded-lg border bg-slate-950/75 shadow-sm transition-all ${
                isRed
                  ? 'border-rose-900/50 hover:border-rose-600/60'
                  : 'border-cyan-900/50 hover:border-cyan-600/60'
              }`}
            >
              {/* Slot Header Label */}
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.2 rounded font-mono leading-tight ${
                      isRed
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    }`}
                  >
                    SLOT {slotIndex + 1}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {getSlotRoleLabel(slotIndex)}
                  </span>
                </div>

                {matchMode === 'team_battle' && slotIds.length > 1 && onRemoveSlot && (
                  <button
                    type="button"
                    onClick={() => onRemoveSlot(slotIndex)}
                    title={`Remove Slot ${slotIndex + 1}`}
                    className="p-0.5 text-slate-500 hover:text-rose-400 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Slot Fighter Picker: Avatar + Dropdown list of fighter names */}
              <div className="flex items-center gap-2">
                {/* Fighter Thumbnail Preview */}
                <div
                  className={`relative w-8 h-8 rounded-md overflow-hidden shrink-0 border bg-slate-900 shadow-sm ${
                    isRed ? 'border-rose-400/60' : 'border-cyan-400/60'
                  }`}
                >
                  {currentFighter.id === 'nordic_guys' ? (
                    <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-px bg-slate-950 p-0.5">
                      {NORDIC_SQUAD_MEMBERS.map((member) => (
                        <CutoutImg
                          key={member.id}
                          src={member.avatarUrl}
                          alt={member.name}
                          className="w-full h-full object-contain"
                        />
                      ))}
                    </div>
                  ) : currentFighter.removeAvatarBg === false ? (
                    <img
                      src={currentFighter.avatarUrl}
                      alt={currentFighter.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-0.5"
                    />
                  ) : (
                    <CutoutImg
                      src={currentFighter.avatarUrl}
                      alt={currentFighter.name}
                      className="w-full h-full object-contain p-0.5"
                    />
                  )}
                </div>

                {/* Dropdown with list of fighter names */}
                <div className="flex-1 min-w-0 relative">
                  <select
                    value={currentFighter.id}
                    onChange={(e) => onUpdateSlot(slotIndex, e.target.value)}
                    className={`w-full bg-slate-900 border text-xs font-bold text-white rounded px-2 py-1 cursor-pointer appearance-none pr-6 truncate transition-colors focus:outline-none focus:ring-1 ${
                      isRed
                        ? 'border-rose-800/60 hover:border-rose-500 focus:ring-rose-400'
                        : 'border-cyan-800/60 hover:border-cyan-500 focus:ring-cyan-400'
                    }`}
                  >
                    {matchMode !== 'duel_1v1' && matchMode !== 'king_of_the_hill' && (
                      <option value="" className="bg-slate-900 text-slate-400 py-1">
                        -- Leave Blank / Empty --
                      </option>
                    )}
                    {effectiveCategoryFilter !== 'all' &&
                      getFighterCategory(currentFighter) !== effectiveCategoryFilter && (
                        <optgroup label="Currently Selected" className="bg-slate-950 text-slate-400">
                          <option value={currentFighter.id} className="bg-slate-900 text-slate-100 py-1">
                            {currentFighter.name}
                          </option>
                        </optgroup>
                      )}
                    {(effectiveCategoryFilter === 'all' || effectiveCategoryFilter === 'main') &&
                      mainFighters.length > 0 && (
                        <optgroup label="Main Fighters" className="bg-slate-950 text-slate-300 font-bold">
                          {mainFighters.map((f) => (
                            <option key={f.id} value={f.id} className="bg-slate-900 text-slate-100 py-1 font-normal">
                              {f.name}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    {(effectiveCategoryFilter === 'all' || effectiveCategoryFilter === 'boss') &&
                      bossFighters.length > 0 && (
                        <optgroup label="Boss" className="bg-slate-950 text-rose-300 font-bold">
                          {bossFighters.map((f) => (
                            <option key={f.id} value={f.id} className="bg-slate-900 text-slate-100 py-1 font-normal">
                              {f.name}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    {(effectiveCategoryFilter === 'all' || effectiveCategoryFilter === 'misc') &&
                      miscFighters.length > 0 && (
                        <optgroup label="Misc" className="bg-slate-950 text-amber-300 font-bold">
                          {miscFighters.map((f) => (
                            <option key={f.id} value={f.id} className="bg-slate-900 text-slate-100 py-1 font-normal">
                              {f.name}
                            </option>
                          ))}
                        </optgroup>
                      )}

                    {(effectiveCategoryFilter === 'all' || effectiveCategoryFilter === 'custom') &&
                      customFighters.length > 0 && (
                        <optgroup label="Custom Fighters" className="bg-slate-950 text-pink-300 font-bold">
                          {customFighters.map((f) => (
                            <option key={f.id} value={f.id} className="bg-slate-900 text-slate-100 py-1 font-normal">
                              {f.name}
                            </option>
                          ))}
                        </optgroup>
                      )}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>


              </div>

              {/* Fighter Stats Pill Info */}
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1 px-0.5">
                {currentFighter.id === 'nordic_guys' ? (
                  <>
                    <span className="text-emerald-400 font-semibold">
                      {Math.max(1, Math.round(500 * hpMult))}×4 HP
                    </span>
                    <span>·</span>
                    <span className="text-sky-400 font-semibold">
                      {Math.abs(dmgMult - 1) > 0.001
                        ? `${dmgMult.toFixed(1)}× DMG`
                        : '4-in-1 Tag'}
                    </span>
                    <span>·</span>
                    <span className="text-slate-300 truncate max-w-[92px] text-right font-semibold">
                      SE→DK→FI→NO
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-emerald-400 font-semibold">
                      {Math.max(1, Math.round(currentFighter.maxHp * hpMult))} HP
                    </span>
                    <span>·</span>
                    <span className="text-rose-400 font-semibold">
                      {currentFighter.projectileType === 'flintlock_pistol'
                        ? `${Math.max(1, Math.round(240 * dmgMult))}-${Math.max(1, Math.round(420 * dmgMult))} DMG`
                        : currentFighter.projectileType === 'curing_light'
                        ? `${Math.max(1, Math.round(60 * dmgMult))}/tick DMG`
                        : currentFighter.projectileType === 'cursor_drag'
                        ? `${Math.max(1, Math.round(80 * dmgMult))}-${Math.max(1, Math.round(150 * dmgMult))} DMG`
                        : currentFighter.projectileType === 'lego_trail'
                        ? `${Math.max(1, Math.round(currentFighter.damage * dmgMult))}/step DMG`
                        : `${Math.max(1, Math.round(currentFighter.damage * dmgMult))} DMG`}
                    </span>
                    <span>·</span>
                    <span className="text-slate-400 truncate max-w-[80px] text-right capitalize">
                      {currentFighter.customWeaponName
                        ? currentFighter.customWeaponName
                        : currentFighter.projectileType === 'cursor_drag'
                        ? 'Mouse Drag'
                        : currentFighter.projectileType === 'vengeful_thumb'
                        ? '5× Thumb Burst'
                        : currentFighter.projectileType === 'kendo_strike'
                        ? 'Wait & Strike'
                        : currentFighter.projectileType === 'haniwa_placeholder'
                        ? 'Slow Creep & Collide'
                        : currentFighter.projectileType === 'batter_bat'
                        ? 'Bat Deflect'
                        : currentFighter.projectileType === 'moon_dust' || currentFighter.projectileType === 'astronaut_placeholder'
                        ? 'Moon Dust & Station'
                        : currentFighter.projectileType === 'carpenter_nail'
                        ? 'Nail Shot'
                        : currentFighter.projectileType === 'hockey_stick_smack'
                        ? 'Puck Slapshot'
                        : currentFighter.projectileType === 'magnetic_hockey_stick_smack'
                        ? 'Magnetic Puck'
                        : currentFighter.projectileType === 'shotgun_pellet'
                        ? 'Shotgun Spray (2.9s)'
                        : currentFighter.projectileType === 'swedish_fish'
                        ? 'Swedish Fish'
                        : currentFighter.projectileType === 'lego_trail'
                        ? 'Lego Trail'
                        : currentFighter.projectileType === 'finnish_shockwave'
                        ? 'Ring Shockwave'
                        : currentFighter.projectileType === 'shield_bash'
                        ? 'Shield Bash'
                        : currentFighter.projectileType === 'tech_buzzsaw_tentacles'
                        ? '4× Spoon Tentacles'
                        : currentFighter.projectileType === 'custom_projectile'
                        ? 'Custom Throw'
                        : currentFighter.projectileType === 'custom_melee'
                        ? 'Custom Melee'
                        : currentFighter.projectileType.replace(/_/g, ' ')}
                    </span>
                  </>
                )}
              </div>

              {/* Health & Damage Multiplier Bars */}
              {onUpdateSlotMultiplier && (
                <div className="mt-1.5 pt-1.5 border-t border-slate-800/80 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-7 text-[9px] font-mono font-bold text-emerald-400 shrink-0">
                      HP×
                    </span>
                    <input
                      type="range"
                      min={0.1}
                      max={5}
                      step={0.1}
                      value={hpMult}
                      onChange={(e) =>
                        onUpdateSlotMultiplier(slotIndex, { hp: Number(e.target.value) })
                      }
                      aria-label={`Slot ${slotIndex + 1} Health Multiplier`}
                      className="flex-1 min-w-0 h-1.5 accent-emerald-400 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateSlotMultiplier(slotIndex, { hp: 1 })}
                      disabled={Math.abs(hpMult - 1) < 0.001}
                      title={Math.abs(hpMult - 1) < 0.001 ? 'Default 1.0× HP' : 'Click to reset HP multiplier to 1.0×'}
                      className={`w-9 text-right text-[10px] font-mono font-bold tabular-nums transition-colors ${
                        Math.abs(hpMult - 1) < 0.001
                          ? 'text-slate-400 cursor-default'
                          : 'text-emerald-300 hover:text-white cursor-pointer'
                      }`}
                    >
                      {hpMult.toFixed(1)}×
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-7 text-[9px] font-mono font-bold text-rose-400 shrink-0">
                      DMG×
                    </span>
                    <input
                      type="range"
                      min={0.1}
                      max={5}
                      step={0.1}
                      value={dmgMult}
                      onChange={(e) =>
                        onUpdateSlotMultiplier(slotIndex, { damage: Number(e.target.value) })
                      }
                      aria-label={`Slot ${slotIndex + 1} Damage Multiplier`}
                      className="flex-1 min-w-0 h-1.5 accent-rose-400 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateSlotMultiplier(slotIndex, { damage: 1 })}
                      disabled={Math.abs(dmgMult - 1) < 0.001}
                      title={Math.abs(dmgMult - 1) < 0.001 ? 'Default 1.0× DMG' : 'Click to reset Damage multiplier to 1.0×'}
                      className={`w-9 text-right text-[10px] font-mono font-bold tabular-nums transition-colors ${
                        Math.abs(dmgMult - 1) < 0.001
                          ? 'text-slate-400 cursor-default'
                          : 'text-rose-300 hover:text-white cursor-pointer'
                      }`}
                    >
                      {dmgMult.toFixed(1)}×
                    </button>
                  </div>
                </div>
              )}


            </div>
          );
        })}

        {/* Warning Sign when slots exceed 6 */}
        {matchMode === 'team_battle' && slotIds.length >= 6 && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-950/80 border border-amber-500/60 text-[11px] font-medium text-amber-200 shadow-lg animate-pulse">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="leading-tight">
              Warning: Roster has {slotIds.length} fighters! Large battles (&gt;6) may cause performance chaos.
            </span>
          </div>
        )}

        {/* Add Slot button for Team Battle */}
        {matchMode === 'team_battle' && onAddSlot && (
          <button
            type="button"
            onClick={onAddSlot}
            className={`w-full py-1.5 px-2 rounded-lg border border-dashed flex items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
              isRed
                ? 'border-rose-500/40 text-rose-300 hover:bg-rose-950/40 hover:border-rose-400'
                : 'border-cyan-500/40 text-cyan-300 hover:bg-cyan-950/40 hover:border-cyan-400'
            }`}
          >
            <Plus className="w-3 h-3" />
            <span>Add Member Slot</span>
          </button>
        )}
      </div>
    </aside>
  );
};
