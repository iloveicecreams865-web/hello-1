export interface Fighter {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
  color: string; // Current DVD border/glow color
  colorPaletteIndex: number;
  
  // Position and DVD Physics
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  
  // Combat stats
  maxHp: number;
  hp: number;
  shield: number;
  damage: number;
  fireRate: number; // seconds between shots
  lastShotTime: number;
  projectileSpeed: number;
  projectileType: ProjectileType;
  
  // Counters & state
  kills: number;
  damageDealt: number;
  wallBounces: number;
  isAlive: boolean;
  hitFlashTimer: number; // for visual hit impact
  
  // Lore & quirks
  quote: string;
  watermark: string;

  // Custom Fighter & Asset overrides
  isCustom?: boolean;
  preserveCustomAvatar?: boolean;
  removeAvatarBg?: boolean;
  customWeaponUrl?: string;
  customWeaponName?: string;
  customWeaponScale?: number;

  // Team & Mode
  team?: 'team_a' | 'team_b';
  isTagReserve?: boolean;
  tagOrder?: number;
  nordicUnitKey?: string;
  nordicTagOrder?: number;
  slotKey?: string;
  hpMultiplier?: number;
  damageMultiplier?: number;
}

export interface SlotMultipliers {
  hp: number;
  damage: number;
}

export type MatchMode =
  | 'duel_1v1'
  | 'tag_3v3'
  | 'team_battle'
  | 'battle_royale'
  | 'king_of_the_hill';

export type ProjectileType = 
  | 'closed_laptop_smack'
  | 'spud_wrench_smack'
  | 'taser_beam'
  | 'thumbs_up'
  | 'tech_tablet'
  | 'powerpoint_slide'
  | 'flintlock_pistol'
  | 'insect_net'
  | 'curing_light'
  | 'jetpack_flight'
  | 'milk_gallon'
  | 'memo_airplane'
  | 'cursor_drag'
  | 'vengeful_thumb'
  | 'kendo_strike'
  | 'haniwa_placeholder'
  | 'batter_bat'
  | 'baseball'
  | 'moon_dust'
  | 'astronaut_placeholder'
  | 'carpenter_nail'
  | 'hockey_stick_smack'
  | 'magnetic_hockey_stick_smack'
  | 'shotgun_pellet'
  | 'potato_spud'
  | 'swedish_fish'
  | 'lego_trail'
  | 'finnish_shockwave'
  | 'shield_bash'
  | 'tech_buzzsaw_tentacles'
  | 'orthodontist_boss'
  | 'custom_projectile'
  | 'custom_melee';

export interface Projectile {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerColor: string;
  ownerTeam?: 'team_a' | 'team_b';
  type: ProjectileType;
  customImageUrl?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  bouncesRemaining: number;
  lifetime: number;
  maxLifetime: number;
  rotation: number;
  vRot: number;
  originX?: number;
  originY?: number;
  traveledDist?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  lifetime: number;
  maxLifetime: number;
  type: 'spark' | 'smoke' | 'confetti' | 'text' | 'watermark' | 'shockwave';
  text?: string;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  fontSize: number;
  opacity: number;
  lifetime: number;
}

export interface PowerUp {
  id: string;
  type: 'espresso' | 'bonus' | 'merger' | 'memo_shield';
  name: string;
  x: number;
  y: number;
  radius: number;
  spawnTime: number;
  duration: number;
}

export interface CombatEvent {
  id: string;
  timestamp: number;
  type: 'kill' | 'info' | 'powerup';
  message: string;
  actorId?: string;
  targetId?: string;
  color?: string;
}

export type ArenaPosition = 'left' | 'right' | 'top' | 'bottom';

export type SimulationQuality =
  | '4k_cinema'
  | 'high'
  | 'balanced'
  | 'performance'
  | 'potato';

export interface ArenaSettings {
  matchMode: MatchMode;
  simulationSpeed: number;
  fighterFriction: number;
  ricochetProjectiles: boolean;
  lmsEnabled: boolean;
  fighterBodyCollision: boolean;
  powerUpsEnabled: boolean;
  soundEnabled: boolean;
  volume: number;
  crtEffect: boolean;
  cameraMode: boolean;
  dvdTrail: boolean;
  kothTimerSec: number;
  kothCaptureRate: number;
  arenaPosition: ArenaPosition;
  customBackgroundUrl: string | null;
  customBackgroundFit: 'cover' | 'contain' | 'stretch';
  simulationQuality: SimulationQuality;
}

export type SimulationState = 'IDLE' | 'RUNNING' | 'PAUSED' | 'GAME_OVER';
