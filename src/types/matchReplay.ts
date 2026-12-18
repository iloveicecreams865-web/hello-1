import { Fighter } from './simulation';

export type LmsPairId =
  | 'cereal_killer_vs_police_guy'
  | 'creator_vs_vengeful_thumb'
  | 'creator_vs_creator'
  | 'britannia_vs_kendo'
  | 'cereal_killer_vs_dentist_guy'
  | 'astronaut_vs_jetpack'
  | 'carpenter_vs_steelworks'
  | 'hockey_vs_batter';
export type LmsSpeakerRole =
  | 'police'
  | 'cereal_killer'
  | 'creator'
  | 'creator_clone'
  | 'vengeful_thumb'
  | 'britannia'
  | 'kendo'
  | 'dentist'
  | 'astronaut'
  | 'jetpack'
  | 'carpenter'
  | 'steelworks'
  | 'hockey'
  | 'batter';

export type SoundCuePayload =
  | { kind: 'clip'; url: string; gainMultiplier: number }
  | { kind: 'bounce'; pitchMultiplier: number }
  | { kind: 'shootFallback' }
  | { kind: 'netWhooshSynth' }
  | { kind: 'laptopSmack' }
  | { kind: 'taserZap' }
  | { kind: 'slideClick' }
  | { kind: 'cornerHit' }
  | { kind: 'powerUp' }
  | { kind: 'jetpackBump' }
  | { kind: 'jetpackIgnite'; resumeLoopOnly: boolean }
  | { kind: 'stopJetpackFlight' }
  | { kind: 'jetpackDeath' }
  | { kind: 'stopJetpackDeath' }
  | { kind: 'jetpackExplosion' }
  | { kind: 'victory' }
  | { kind: 'britanniaVictory' }
  | { kind: 'stopBritanniaVictory' }
  | { kind: 'cerealKillerVictory'; url: string }
  | { kind: 'stopCerealKillerVictory' }
  | { kind: 'dentistBagSearch'; targetDuration: number }
  | { kind: 'stopDentistBagSearch' }
  | { kind: 'curingLightTick' }
  | { kind: 'curingLightEnd' }
  | { kind: 'milkThrow' }
  | { kind: 'milkSplash' }
  | { kind: 'startCerealKillerSpoonLoop' }
  | { kind: 'stopCerealKillerSpoonLoop' }
  | { kind: 'dialogueBlip'; speakerRole: LmsSpeakerRole }
  | { kind: 'startLmsMusic'; pairId?: LmsPairId }
  | { kind: 'stopLmsMusic' }
  | { kind: 'dienationWinner' }
  | { kind: 'stopDienationWinner' }
  | { kind: 'cursorClick' }
  | { kind: 'cursorWallSmack'; intensity: number }
  | { kind: 'venSignHit' }
  | { kind: 'kendoFocus' }
  | { kind: 'kendoStrike'; hit: boolean }
  | { kind: 'carHorn' }
  | { kind: 'carCrash' }
  | { kind: 'startHaniwaScrapeLoop' }
  | { kind: 'stopHaniwaScrapeLoop' }
  | { kind: 'haniwaCrumble' }
  | { kind: 'batSwing' }
  | { kind: 'batDeflect' }
  | { kind: 'batterOblivionKO' }
  | { kind: 'startKothMatchMusic'; startOffsetSec?: number }
  | { kind: 'stopKothMatchMusic' }
  | { kind: 'startKothOvertimeMusic' }
  | { kind: 'stopKothOvertimeMusic' }
  | { kind: 'astronautLand' }
  | { kind: 'astronautWarpEnter' }
  | { kind: 'astronautWarpOut' }
  | { kind: 'shotgunBlast' }
  | { kind: 'swedishFish' }
  | { kind: 'startDanishLegoLoop' }
  | { kind: 'stopDanishLegoLoop' }
  | { kind: 'finnishShockwave' }
  | { kind: 'shieldBashCharge' }
  | { kind: 'shieldBashHit' };

export interface KothHudState {
  redProgress: number;
  blueProgress: number;
  redRate?: number;
  blueRate?: number;
  baseCaptureRate?: number;
  timeRemainingSec: number;
  overtime: boolean;
  zoneStatus: 'neutral' | 'team_a' | 'team_b' | 'contested';
  redInZone: number;
  blueInZone: number;
  respawnTimers: Record<string, number>;
  winnerTeam: 'team_a' | 'team_b' | null;
  winReason: 'captured' | 'timeout' | null;
}

export interface KothIntroCardState {
  phase: 'hill' | 'red_team' | 'blue_team';
  phaseTitle: string;
  speakerName: string;
  speakerAvatarUrl: string | null;
  speakerColor: string;
  teamLabel: string;
  squadNames: string[];
  text: string;
  stepIndex: number;
  totalSteps: number;
}

export interface ReplayHudFrame {
  tMs: number;
  fighters: Fighter[];
  lmsPairId: LmsPairId | null;
  cerealKillerCaptionActive: boolean;
  lmsCutsceneState: {
    line: {
      speakerRole: LmsSpeakerRole;
      speakerName: string;
      speakerAvatarUrl: string;
      text: string;
    };
    stepIndex: number;
    totalSteps: number;
  } | null;
  kothIntroState?: KothIntroCardState | null;
  kothState?: KothHudState | null;
}

export interface ReplayAudioCue {
  tMs: number;
  payload: SoundCuePayload;
}

export interface RecordedMatch {
  videoUrl: string | null;
  fallbackFrames?: Array<{ tMs: number; dataUrl: string }>;
  durationMs: number;
  width: number;
  height: number;
  hudFrames: ReplayHudFrame[];
  audioCues: ReplayAudioCue[];
  winner: Fighter | null;
  loser: Fighter | null;
}
