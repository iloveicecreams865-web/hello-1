/**
 * Web Audio API synthesizer for retro DVD screensaver sounds & battle effects,
 * with custom audio asset support for signature weapon impacts.
 */

import type { LmsPairId, LmsSpeakerRole, SoundCuePayload } from '../types/matchReplay';

const BATON_HIT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_sMWt1KYoXZ4_TF2-Scout-Metal-Bat-Sound-Effect_005_128k_471d6fdd.m4a';

const WRENCH_HIT_AUDIO_URL =
  '/assets/aistudio/_TF2__Wrench_Hit_7305d338.ogg';

const BEAM_PLACE_AUDIO_URL =
  '/assets/aistudio/Auwrench_9dc4abb1.ogg';

const BEAM_HIT_AUDIO_URL =
  '/assets/aistudio/metal_pipe.mp4_-_Creator_Store_5348ff24.ogg';

const VEN_SIGN_HIT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_0QDnzZTkEps_The-battle-cats-critical-hit-sound-effect_006_128k_c5eb3881.m4a';

const TAG_IN_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_R8phry12ljs_The-Battle-Cats-Boss-Shockwave-Sound-Effect_006_128k_bf4342a1.m4a';

const KILL_SOUND_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_UdlpiQex9pA_TF2-default-kill-sound-effect-free-to-use_005_128k_2e14be59.m4a';

const COFFEE_DRINK_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_thqDuJWEyMU_ROBLOX-Bloxy-Cola-Drink-Sound-Effect_007_128k_7a0047d0.m4a';

const DEFAULT_HIT_AUDIO_URL =
  '/assets/aistudio/item_asylum_hit_sound_tltltltltltltlt_-_Creator_Store_f7d9f958.ogg';

const THUMB_UP_SHOOT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_vKyK6CAnjdc_Discord-Ping-Sound_007_128k_96292c37.m4a';

const VENGEFUL_THUMB_BURST_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_4oFdKcVGbRU_IM-VERY-ANGRY-sound-effect_008_128k_b07a448d.m4a';

const POLICE_FREEZE_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_FhM-iG1ceIg_Police-FREEZE-Sound-Effect_004_128k_a3edb45d.m4a';

const AUDIENCE_CLAP_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_zsrWXMfEogY_Audience-Clapping-Sound-Effects-no-copyright_008_128k_d4862757.m4a';

const LIGHTNING_STRIKE_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_tPs2m9_7cls_storm-lightning-and-thunder-sound-effect_008_128k_bd6c6a5f.m4a';

const MUSKET_MAKE_READY_AUDIO_URL =
  '/assets/aistudio/Musket_Make_Ready_-_Creator_Store_1d641f74.ogg';

const MUSKET_FIRE_AUDIO_URL =
  '/assets/aistudio/musket_fire_sound_-_Creator_Store_e5197646.ogg';

const SABRE_ATTACK_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_DrsIKHM4DxU_Lunge-Linked-Sword-Roblox_006_128k_4b92c681.m4a';

const SABRE_EQUIP_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_PKVeP1PKQ4s_ROBLOX-Sword-Equip-Unsheath-Sound-Effect_005_128k_2b589126.m4a';

const WALL_COLLIDE_AUDIO_URLS = [
  '/assets/aistudio/footsteps_tf2-boosted_07b52795.mp3',
  '/assets/aistudio/tf2-sfx-concrete-walking-sound-effect-made-with-Voicemod-boosted_26c1b6f7.mp3',
];

const BRITANNIA_VICTORY_AUDIO_URL =
  '/assets/aistudio/Video_Project_16_33a5a585.m4a';

const CURING_LIGHT_EQUIP_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_1bHWpWImQSU_Team-Fortress-2-SFX-Server-Join-Equip-Weapon_005_128k_841167d5.m4a';

const CURING_LIGHT_FIRST_HIT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_YZOies13w3Y_ash-baby-theme-nico-s-nextbots_008_128k_2383d9b6.m4a';

const CURING_LIGHT_BAG_AUDIO_URL =
  '/assets/aistudio/YTSave.to_Shorts_Media_kA_QuFvx6nc_Garry-s-Mod-Ragdoll-Sound-Effect-memes-funny_008_128k_406d778d.m4a';

const PROBE_STAB_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_TqjENeIkEp4_Stab-Sound-Effect_006_128k_c9f71a71.m4a';

const CARPENTER_NAIL_HIT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_Shorts_Media_NKhZxHaH_2o_Knife-stab-SOUND-EFFECT-HD_007_128k_088509ce.m4a';

const CARPENTER_HAMMER_HIT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_lOhL8EMxQx0_Hammer-Hit-Metal-Sound-Effect_006_128k_6cbb0c50.m4a';

const NET_WHOOSH_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_eIxYxz73f0I_FAST-WHOOSH-SOUND-EFFECTS-SOUNDEES_005_128k_b46b3629.m4a';

const DANISH_LEGO_LOOP_AUDIO_URL =
  '/assets/images/danish_lego_sound.m4a';

const BUG_COLLECT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_hDgLKfplwqU_Roblox-old-Badge-giver-sound_006_128k_36b1c4de.m4a';

const JETPACK_FLIGHT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_9IJTY4Odf5o_Roblox-Rocket-Launcher-Launching-Sound_005_128k_43283325.m4a';

const JETPACK_DEATH_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_FB46XSzJgMg_Wario-Dies-Sound-Effect_007_128k_8e49e20c.m4a';

const JETPACK_EXPLOSION_AUDIO_URL =
  '/assets/aistudio/YTSave.to_Shorts_Media_MKK5FOAtG2s_Explosion-meme_007_128k_1422d2b0.m4a';

const HOCKEY_PUCK_HIT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_08EqQPIvHOU_TF2-Frying-Pan-Hit-Sound-Effect-Download_007_128k_0d11f068.m4a';

const CEREAL_KILLER_VICTORY_AUDIO_URLS = [
  '/assets/aistudio/your_souls_are_mine_headless_horseman_1_7d62dc93.ogg',
  '/assets/aistudio/your_suls_armine_headlhess_horseman_2_935fa1ee.ogg',
];

const CEREAL_KILLER_HURT_AUDIO_URLS = [
  '/assets/aistudio/hurt_sound_1_ad801e4f.ogg',
  '/assets/aistudio/hurt_sound_2_58cb4940.ogg',
  '/assets/aistudio/hurt_sound_3_5a714e6d.ogg',
  '/assets/aistudio/hurt_sound_4_067a78c1.ogg',
];

const CEREAL_KILLER_SPOON_LOOP_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_I0nFANYRNzk_Ultrakill-Enrage-sound-free-to-use_008_128k_a6043bc4.m4a';

const LMS_VIGILANTE_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_khCNTNQba0U_Die-of-Death-OST-Vigilante-Shootdown_008_128k_128500cb.m4a';

const LMS_CREATION_OF_HATRED_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_RoFJA-b8f20_CREATION-OF-HATRED-1x1x1x1-vs-Shedletsky-Theme-FORSAKEN_008_128k_d5c7ca8c.m4a';

const LMS_KINGS_MOUNTAIN_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_ynWDUU_epRs_Lexington-Concord-OST-Kings-Mountain-VIP-Final-Wave_010_128k_fc6b8e51.m4a';

const LMS_SIGHTBREAKER_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_5WEaKaHzk8s_Sightbreaker-LMS-Die-of-Death-OST-Flashlight-VS-Pursuer-Last-Man-Standing_008_128k_70f4e223.m4a';

const LMS_DIENATION_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_Eg1BG7uABS8_Die-Of-Death-OST-Dienation-LMS-Special-Round-With-Winner-Sound_007_128k_b9f1dcd3.m4a';

const LMS_FRY_OR_BE_FRIED_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_mXcMLSUCdps_Fry-or-be-Fried-Frybomber-LMS-Die-of-Death-OST_008_128k_47dd9154.m4a';

const LMS_PANDEMONIUM_CODA_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_1i_xoGBVvwg_PANDEMONIUM-CODA-CRABLOOSHI-PHIGHTING-OST-3_008_128k_39206c32.m4a';

const SWEDISH_FISH_AUDIO_URL =
  '/assets/images/swedish_guy_sound.wav';

const FINNISH_SHOCKWAVE_AUDIO_URL =
  '/assets/images/finnish_shockwave_sound.m4a';

const NORWEGIAN_SHIELD_BASH_AUDIO_URL =
  '/assets/images/norwegian_shield_bash_sound.ogg';

const LMS_CREATOR_SELF_DOUBT_MUSIC_URL = '/assets/aistudio/creator_vs_creator_lms.m4a?v=3';

const DIENATION_WINNER_START_SEC = 67.35;

const CURSOR_CLICK_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_i0DON3AjhW4_Mouse-Click-Sound-Effect_008_128k_8a3e7380.m4a';

const KENDO_HIT_AUDIO_URL =
  '/assets/aistudio/BarrierBreak__Battle_Cats_SFX__-_Creator_Store_b3b141f1.ogg';

const KENDO_BLOCK_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_Hk_pvb9gzQY_Parry-ULTRAKILL-SFXs_005_128k_e5005386.m4a';

const HANIWA_SCRAPE_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_7cAnlZ1U1Mg_Concrete-scrape-loop_007_128k_8cb3ba84.m4a';

const HANIWA_DEATH_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_8Z0JhcWURDY_Lego-Break-Fall-Apart-Sound-Effect-HD_008_128k_96641f0c.m4a';

export const BATTER_GRUNT_AUDIO_URLS = [
  '/assets/aistudio/batter_grunt_11_boosted.m4a',
  '/assets/aistudio/batter_grunt_10_boosted.m4a',
];

export const PIZZA_TOWER_TAUNT_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_gWr4xRD7TUc_PIZZA-TOWER-Taunt-Sound-Effect_007_128k_f2767687.m4a';

export const BATTER_HOME_RUN_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_h_6X13_vyRg_Wii-Sports-Home-run-Greenscreen_005_128k_7faa0d86.m4a';

const KOTH_MATCH_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_ch6G2a8xGt4_PHIGHT-CRABLOOSHI-PHIGHTING-OST-1_008_128k_a0cb4a52.m4a';
const KOTH_MATCH_DROP_OFFSET_SEC = 10.0;

const KOTH_OVERTIME_MUSIC_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_P82M6Dgi3s0_SENSORY-OVERLOAD-KEY-AFTER-KEY-PHIGHTING-OST_008_128k_46da20e0.m4a';

const ASTRO_LAND_AUDIO_URL =
  '/assets/aistudio/YTSave.to_Shorts_Media_0cQhRqR48ng_Sound-Ideas-ROCK-CRASH-STONE-STATUE-FALL-AND-BREAK-02_008_128k_7882876d.m4a';

const ASTRO_WARP_ENTER_AUDIO_URL =
  '/assets/aistudio/warp_enter_7e97d195.mp4';

const ASTRO_WARP_OUT_AUDIO_URL =
  '/assets/aistudio/warp_out_ba6c6bf4.mp4';

const SHOTGUN_RELOAD_AUDIO_URL =
  '/assets/aistudio/YTSave.to_Shorts_Media_3vf-L2STOSQ_Shotgun-reload-Sound-Effect-Gun-Reloading-Sound-HD_006_128k_6f1ff2eb.m4a';

const SHOTGUN_FIRE_AUDIO_URL =
  '/assets/aistudio/YTSave.to_YouTube_Media_q6Vj40bdbho_Gunshot-Sound-Effect_005_128k_c9562644.m4a';

interface AudioClipState {
  rawBuffer: ArrayBuffer | null;
  decodedBuffer: AudioBuffer | null;
  loadingPromise: Promise<void> | null;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private volume: number = 0.5;
  private clips: Map<string, AudioClipState> = new Map();
  private lastShotgunReloadAt: number = 0;
  private britanniaVictorySource: AudioBufferSourceNode | null = null;
  private britanniaVictoryGain: GainNode | null = null;
  private britanniaVictoryHtmlAudio: HTMLAudioElement | null = null;
  private dentistBagSource: AudioBufferSourceNode | null = null;
  private dentistBagGain: GainNode | null = null;
  private dentistBagHtmlAudio: HTMLAudioElement | null = null;
  private jetpackFlightSource: AudioBufferSourceNode | null = null;
  private jetpackFlightGain: GainNode | null = null;
  private jetpackFlightHtmlAudio: HTMLAudioElement | null = null;
  private jetpackLoopBuffer: AudioBuffer | null = null;
  private jetpackLoopBounds: { startOffset: number; loopStart: number; loopEnd: number } | null = null;
  private jetpackDeathSource: AudioBufferSourceNode | null = null;
  private jetpackDeathGain: GainNode | null = null;
  private jetpackDeathHtmlAudio: HTMLAudioElement | null = null;
  private cerealKillerVictorySource: AudioBufferSourceNode | null = null;
  private cerealKillerVictoryGain: GainNode | null = null;
  private cerealKillerVictoryHtmlAudio: HTMLAudioElement | null = null;
  private cerealKillerVictoryOnEnded: (() => void) | null = null;
  private cerealKillerSpoonLoopSource: AudioBufferSourceNode | null = null;
  private cerealKillerSpoonLoopGain: GainNode | null = null;
  private cerealKillerSpoonLoopHtmlAudio: HTMLAudioElement | null = null;
  private haniwaScrapeLoopSource: AudioBufferSourceNode | null = null;
  private haniwaScrapeLoopGain: GainNode | null = null;
  private haniwaScrapeLoopHtmlAudio: HTMLAudioElement | null = null;
  private haniwaScrapeOffsetSec: number = 0;
  private haniwaScrapeStartCtxTime: number = 0;
  private haniwaScrapeDurationSec: number = 4.62;

  private danishLegoLoopSource: AudioBufferSourceNode | null = null;
  private danishLegoLoopGain: GainNode | null = null;
  private danishLegoLoopHtmlAudio: HTMLAudioElement | null = null;
  private danishLegoOffsetSec: number = 0;
  private danishLegoStartCtxTime: number = 0;
  private danishLegoDurationSec: number = 2.5;
  private finnishShockwaveSource: AudioBufferSourceNode | null = null;
  private finnishShockwaveGain: GainNode | null = null;
  private finnishShockwaveHtmlAudio: HTMLAudioElement | null = null;
  private norwegianShieldBashSource: AudioBufferSourceNode | null = null;
  private norwegianShieldBashGain: GainNode | null = null;
  private norwegianShieldBashHtmlAudio: HTMLAudioElement | null = null;
  private lmsMusicSource: AudioBufferSourceNode | null = null;
  private lmsMusicGain: GainNode | null = null;
  private lmsMusicHtmlAudio: HTMLAudioElement | null = null;
  private currentLmsPairId: LmsPairId | null = null;
  private lmsMusicStartCtxTime: number = 0;
  private lmsMusicOffsetSec: number = 0;
  private lmsMusicDurationSec: number = 0;
  private lmsMusicPaused: boolean = false;
  private lmsPausedPairId: LmsPairId | null = null;
  private dienationWinnerSource: AudioBufferSourceNode | null = null;
  private dienationWinnerGain: GainNode | null = null;
  private dienationWinnerHtmlAudio: HTMLAudioElement | null = null;
  private kothMatchMusicSource: AudioBufferSourceNode | null = null;
  private kothMatchMusicGain: GainNode | null = null;
  private kothMatchMusicHtmlAudio: HTMLAudioElement | null = null;
  private kothMatchMusicStartCtxTime: number = 0;
  private kothMatchMusicOffsetSec: number = 0;
  private kothMatchMusicDurationSec: number = 0;
  private kothMatchMusicPaused: boolean = false;
  private kothOvertimeMusicSource: AudioBufferSourceNode | null = null;
  private kothOvertimeMusicGain: GainNode | null = null;
  private kothOvertimeMusicHtmlAudio: HTMLAudioElement | null = null;
  private lastCerealKillerHurtAt: number = 0;
  private cursorClickTrimmedBuffer: AudioBuffer | null = null;
  private carpenterHammerStartOffsetSec: number | null = null;
  private cueListeners: Set<(cue: SoundCuePayload) => void> = new Set();
  private isDispatchingReplayCue: boolean = false;

  public subscribeCues(listener: (cue: SoundCuePayload) => void): () => void {
    this.cueListeners.add(listener);
    return () => {
      this.cueListeners.delete(listener);
    };
  }

  private emitCue(cue: SoundCuePayload) {
    if (this.isDispatchingReplayCue || this.cueListeners.size === 0) return;
    this.cueListeners.forEach((fn) => fn(cue));
  }

  public stopNonLmsActiveAudio() {
    this.stopBritanniaVictory();
    this.stopCerealKillerVictory();
    this.stopCerealKillerSpoonLoop();
    this.stopHaniwaScrapeLoop();
    this.haniwaScrapeOffsetSec = 0;
    this.stopDanishLegoLoop();
    this.danishLegoOffsetSec = 0;
    this.stopFinnishShockwave();
    this.stopNorwegianShieldBash();
    this.stopDentistBagSearch();
    this.stopJetpackFlight();
    this.stopJetpackDeath();
    this.stopDienationWinner();
  }

  public stopAllActiveAudio() {
    this.stopNonLmsActiveAudio();
    this.stopLmsMusic();
    this.stopKothMatchMusic();
    this.stopKothOvertimeMusic();
  }

  public dispatchReplayCue(cue: SoundCuePayload) {
    this.isDispatchingReplayCue = true;
    try {
      switch (cue.kind) {
        case 'clip':
          this.playClip(cue.url, cue.gainMultiplier);
          break;
        case 'bounce':
          this.playBounce(cue.pitchMultiplier);
          break;
        case 'shootFallback':
          this.playShoot();
          break;
        case 'netWhooshSynth':
          this.playNetWhoosh();
          break;
        case 'laptopSmack':
          this.playLaptopSmack();
          break;
        case 'taserZap':
          this.playTaserZap();
          break;
        case 'slideClick':
          this.playSlideClick();
          break;
        case 'cornerHit':
          this.playCornerHit();
          break;
        case 'powerUp':
          this.playPowerUp();
          break;
        case 'jetpackBump':
          this.playJetpackBump();
          break;
        case 'jetpackIgnite':
          this.playJetpackIgnite(cue.resumeLoopOnly);
          break;
        case 'stopJetpackFlight':
          this.stopJetpackFlight();
          break;
        case 'jetpackDeath':
          this.playJetpackDeath();
          break;
        case 'stopJetpackDeath':
          this.stopJetpackDeath();
          break;
        case 'jetpackExplosion':
          this.playJetpackExplosion();
          break;
        case 'victory':
          this.playVictory();
          break;
        case 'britanniaVictory':
          this.playBritanniaVictory();
          break;
        case 'stopBritanniaVictory':
          this.stopBritanniaVictory();
          break;
        case 'cerealKillerVictory':
          this.playCerealKillerVictory(undefined, cue.url);
          break;
        case 'stopCerealKillerVictory':
          this.stopCerealKillerVictory();
          break;
        case 'dentistBagSearch':
          this.playDentistBagSearch(cue.targetDuration);
          break;
        case 'stopDentistBagSearch':
          this.stopDentistBagSearch();
          break;
        case 'curingLightTick':
          this.playCuringLightTick();
          break;
        case 'curingLightEnd':
          this.playCuringLightEnd();
          break;
        case 'milkThrow':
          this.playMilkThrow();
          break;
        case 'milkSplash':
          this.playMilkSplash();
          break;
        case 'startCerealKillerSpoonLoop':
          this.startCerealKillerSpoonLoop();
          break;
        case 'stopCerealKillerSpoonLoop':
          this.stopCerealKillerSpoonLoop();
          break;
        case 'startHaniwaScrapeLoop':
          this.startHaniwaScrapeLoop();
          break;
        case 'stopHaniwaScrapeLoop':
          this.stopHaniwaScrapeLoop();
          break;
        case 'haniwaCrumble':
          this.playHaniwaCrumble();
          break;
        case 'dialogueBlip':
          this.playDialogueBlip(cue.speakerRole);
          break;
        case 'startLmsMusic':
          this.startLmsMusic(cue.pairId);
          break;
        case 'stopLmsMusic':
          this.stopLmsMusic();
          break;
        case 'dienationWinner':
          this.playDienationWinner();
          break;
        case 'stopDienationWinner':
          this.stopDienationWinner();
          break;
        case 'cursorClick':
          this.playCursorClick();
          break;
        case 'cursorWallSmack':
          this.playCursorWallSmack(cue.intensity);
          break;
        case 'venSignHit':
          this.playVenSignHit();
          break;
        case 'kendoFocus':
          this.playKendoFocus();
          break;
        case 'kendoStrike':
          this.playKendoStrike(cue.hit);
          break;
        case 'carHorn':
          this.playCarHorn();
          break;
        case 'carCrash':
          this.playCarCrash();
          break;
        case 'batSwing':
          this.playBatSwing();
          break;
        case 'batDeflect':
          this.playBatDeflect();
          break;
        case 'batterOblivionKO':
          this.playBatterOblivionKO();
          break;
        case 'startKothMatchMusic':
          this.startKothMatchMusic(cue.startOffsetSec ?? 0, true);
          break;
        case 'stopKothMatchMusic':
          this.stopKothMatchMusic();
          break;
        case 'startKothOvertimeMusic':
          this.startKothOvertimeMusic();
          break;
        case 'stopKothOvertimeMusic':
          this.stopKothOvertimeMusic();
          break;
        case 'astronautLand':
          this.playAstronautLand();
          break;
        case 'astronautWarpEnter':
          this.playAstronautWarpEnter();
          break;
        case 'astronautWarpOut':
          this.playAstronautWarpOut();
          break;
        case 'shotgunBlast':
          this.playShotgunBlast();
          break;
        case 'swedishFish':
          this.playSwedishFish();
          break;
        case 'startDanishLegoLoop':
          this.startDanishLegoLoop();
          break;
        case 'stopDanishLegoLoop':
          this.stopDanishLegoLoop();
          break;
        case 'finnishShockwave':
          this.playFinnishShockwave();
          break;
        case 'shieldBashCharge':
          this.playShieldBashCharge();
          break;
        case 'shieldBashHit':
          this.playShieldBashHit();
          break;
      }
    } finally {
      this.isDispatchingReplayCue = false;
    }
  }

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx && !this.ctx) {
          this.ctx = new AudioCtx();
        }
      } catch {
        // Defer AudioContext creation until user interaction if blocked
      }
      // Audio clips are loaded lazily or upon first AudioContext activation to keep startup fast
    }
  }

  private getClipState(url: string): AudioClipState {
    let state = this.clips.get(url);
    if (!state) {
      state = { rawBuffer: null, decodedBuffer: null, loadingPromise: null };
      this.clips.set(url, state);
    }
    return state;
  }

  private async preloadClip(url: string): Promise<void> {
    const state = this.getClipState(url);
    if (state.decodedBuffer) return;

    if (state.loadingPromise) {
      return state.loadingPromise;
    }

    if (state.rawBuffer && this.ctx) {
      state.loadingPromise = (async () => {
        try {
          if (this.ctx && state.rawBuffer && !state.decodedBuffer) {
            state.decodedBuffer = await this.ctx.decodeAudioData(state.rawBuffer.slice(0));
            if (url === CURSOR_CLICK_AUDIO_URL && state.decodedBuffer) {
              this.buildTrimmedCursorClickBuffer(state.decodedBuffer);
            }
          }
        } catch {
          // Fallback to HTMLAudioElement if decodeAudioData fails
        } finally {
          state.loadingPromise = null;
        }
      })();
      return state.loadingPromise;
    }

    state.loadingPromise = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        state.rawBuffer = await res.arrayBuffer();
        if (this.ctx && !state.decodedBuffer) {
          state.decodedBuffer = await this.ctx.decodeAudioData(state.rawBuffer.slice(0));
          if (url === CURSOR_CLICK_AUDIO_URL && state.decodedBuffer) {
            this.buildTrimmedCursorClickBuffer(state.decodedBuffer);
          }
        }
      } catch {
        // Fallback to HTMLAudioElement when played
      } finally {
        state.loadingPromise = null;
      }
    })();

    return state.loadingPromise;
  }

  private playClip(
    url: string,
    gainMultiplier: number = 1.0,
    startOffsetSec: number = 0,
    emitReplayCue: boolean = true
  ) {
    if (emitReplayCue) {
      this.emitCue({ kind: 'clip', url, gainMultiplier });
    }
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(url);
    const effectiveGain = Math.max(0, this.volume * gainMultiplier);

    if (this.ctx && state.decodedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        const safeOffset =
          startOffsetSec > 0
            ? Math.max(0, Math.min(Math.max(0, state.decodedBuffer.duration - 0.05), startOffsetSec))
            : 0;
        source.start(this.ctx.currentTime, safeOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    } else if (this.ctx && !state.loadingPromise) {
      void this.preloadClip(url);
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(url);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        if (startOffsetSec > 0) {
          const seek = () => {
            try {
              audio.currentTime = startOffsetSec;
            } catch {
              // safe catch
            }
          };
          if (audio.readyState >= 1) {
            seek();
          } else {
            audio.addEventListener('loadedmetadata', seek, { once: true });
          }
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx) {
      void this.preloadClip(DEFAULT_HIT_AUDIO_URL);
      void this.preloadClip(KILL_SOUND_AUDIO_URL);
      void this.preloadClip(TAG_IN_AUDIO_URL);
      void this.preloadClip(CURSOR_CLICK_AUDIO_URL);
      void this.preloadClip(AUDIENCE_CLAP_AUDIO_URL);
      void this.preloadClip(DANISH_LEGO_LOOP_AUDIO_URL);
      void this.preloadClip(SWEDISH_FISH_AUDIO_URL);
      void this.preloadClip(FINNISH_SHOCKWAVE_AUDIO_URL);
      void this.preloadClip(NORWEGIAN_SHIELD_BASH_AUDIO_URL);
      WALL_COLLIDE_AUDIO_URLS.forEach((url) => void this.preloadClip(url));
    }
  }

  public resumeContext() {
    this.initCtx();
  }

  public registerRawAudioBuffer(url: string, rawBuffer: ArrayBuffer) {
    if (!url || !rawBuffer) return;
    const state = this.getClipState(url);
    state.rawBuffer = rawBuffer;
    if (this.ctx && !state.decodedBuffer) {
      void this.preloadClip(url);
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stopBritanniaVictory();
      this.stopCerealKillerVictory();
      this.stopCerealKillerSpoonLoop();
      this.stopHaniwaScrapeLoop();
      this.stopDanishLegoLoop();
      this.stopFinnishShockwave();
      this.stopNorwegianShieldBash();
      this.stopLmsMusic();
      this.stopKothMatchMusic();
      this.stopKothOvertimeMusic();
      this.stopDentistBagSearch();
      this.stopJetpackFlight();
      this.stopJetpackDeath();
      this.stopDienationWinner();
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.britanniaVictoryGain && this.ctx) {
      this.britanniaVictoryGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.britanniaVictoryHtmlAudio) {
      this.britanniaVictoryHtmlAudio.volume = this.volume;
    }
    if (this.cerealKillerVictoryGain && this.ctx) {
      this.cerealKillerVictoryGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.cerealKillerVictoryHtmlAudio) {
      this.cerealKillerVictoryHtmlAudio.volume = this.volume;
    }
    if (this.dentistBagGain && this.ctx) {
      this.dentistBagGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.dentistBagHtmlAudio) {
      this.dentistBagHtmlAudio.volume = this.volume;
    }
    if (this.jetpackFlightGain && this.ctx) {
      this.jetpackFlightGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, this.volume * 0.38)),
        this.ctx.currentTime
      );
    }
    if (this.jetpackFlightHtmlAudio) {
      this.jetpackFlightHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.38));
    }
    if (this.jetpackDeathGain && this.ctx) {
      this.jetpackDeathGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.jetpackDeathHtmlAudio) {
      this.jetpackDeathHtmlAudio.volume = this.volume;
    }
    const lmsGainMult = this.currentLmsPairId === 'creator_vs_creator' ? 1.08 : 0.95;
    if (this.lmsMusicGain && this.ctx) {
      this.lmsMusicGain.gain.setValueAtTime(
        Math.max(0, this.volume * lmsGainMult),
        this.ctx.currentTime
      );
    }
    if (this.lmsMusicHtmlAudio) {
      this.lmsMusicHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * lmsGainMult));
    }
    if (this.dienationWinnerGain && this.ctx) {
      this.dienationWinnerGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, this.volume * 0.78)),
        this.ctx.currentTime
      );
    }
    if (this.dienationWinnerHtmlAudio) {
      this.dienationWinnerHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.78));
    }
    if (this.kothMatchMusicGain && this.ctx) {
      this.kothMatchMusicGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, this.volume * 0.68)),
        this.ctx.currentTime
      );
    }
    if (this.kothMatchMusicHtmlAudio) {
      this.kothMatchMusicHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.68));
    }
    if (this.kothOvertimeMusicGain && this.ctx) {
      this.kothOvertimeMusicGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, this.volume * 0.72)),
        this.ctx.currentTime
      );
    }
    if (this.kothOvertimeMusicHtmlAudio) {
      this.kothOvertimeMusicHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.72));
    }
    if (this.haniwaScrapeLoopGain && this.ctx) {
      this.haniwaScrapeLoopGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, this.volume * 0.55)),
        this.ctx.currentTime
      );
    }
    if (this.haniwaScrapeLoopHtmlAudio) {
      this.haniwaScrapeLoopHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.55));
    }
    if (this.danishLegoLoopGain && this.ctx) {
      this.danishLegoLoopGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, this.volume)),
        this.ctx.currentTime
      );
    }
    if (this.danishLegoLoopHtmlAudio) {
      this.danishLegoLoopHtmlAudio.volume = Math.max(0, Math.min(1, this.volume));
    }
    if (this.finnishShockwaveGain && this.ctx) {
      this.finnishShockwaveGain.gain.setValueAtTime(
        Math.max(0, Math.min(1.5, this.volume * 1.45)),
        this.ctx.currentTime
      );
    }
    if (this.finnishShockwaveHtmlAudio) {
      this.finnishShockwaveHtmlAudio.volume = Math.max(0, Math.min(1, this.volume * 1.45));
    }
  }

  public playBounce(pitchMultiplier: number = 1.0) {
    this.emitCue({ kind: 'bounce', pitchMultiplier });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const baseFreq = 220 * pitchMultiplier;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.8, t + 0.09);

      gain.gain.setValueAtTime(0.12 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.1);
    } catch {
      // AudioContext policy safe catch
    }
  }

  public playWallCollide() {
    const idx = Math.floor(Math.random() * WALL_COLLIDE_AUDIO_URLS.length);
    this.playClip(WALL_COLLIDE_AUDIO_URLS[idx]);
  }

  public playFlintlockCock() {
    if (!this.enabled) return;
    this.playClip(MUSKET_MAKE_READY_AUDIO_URL);
  }

  public playSwedishFish() {
    if (!this.enabled) return;
    this.playClip(SWEDISH_FISH_AUDIO_URL);
  }

  public playFlintlockShot() {
    if (!this.enabled) return;
    this.playClip(MUSKET_FIRE_AUDIO_URL);
  }

  public playSabreDraw() {
    this.playClip(SABRE_EQUIP_AUDIO_URL);
  }

  public playSabreSlash() {
    this.playClip(SABRE_ATTACK_AUDIO_URL);
  }

  public playShoot(type?: string) {
    if (!this.enabled) return;
    if (type === 'thumbs_up') {
      this.playClip(THUMB_UP_SHOOT_AUDIO_URL);
      return;
    }
    if (type === 'vengeful_thumb') {
      this.playClip(VENGEFUL_THUMB_BURST_AUDIO_URL);
      return;
    }
    if (type === 'flintlock_pistol') {
      this.playFlintlockShot();
      return;
    }
    if (type === 'milk_gallon') {
      this.playMilkThrow();
      return;
    }
    if (type === 'shotgun_pellet') {
      this.playShotgunBlast();
      return;
    }
    if (type === 'swedish_fish') {
      this.playSwedishFish();
      return;
    }
    this.emitCue({ kind: 'shootFallback' });
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(380, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.11);

      gain.gain.setValueAtTime(0.08 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.12);
    } catch {
      // Ignore audio lock
    }
  }

  public isJetpackFlightPlaying(): boolean {
    return Boolean(this.jetpackFlightSource || this.jetpackFlightHtmlAudio);
  }

  public stopJetpackFlight() {
    if (this.jetpackFlightSource || this.jetpackFlightHtmlAudio) {
      this.emitCue({ kind: 'stopJetpackFlight' });
    }
    if (this.jetpackFlightSource) {
      const src = this.jetpackFlightSource;
      this.jetpackFlightSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore if already stopped
      }
    }
    if (this.jetpackFlightGain) {
      const g = this.jetpackFlightGain;
      this.jetpackFlightGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.jetpackFlightHtmlAudio) {
      const audio = this.jetpackFlightHtmlAudio;
      this.jetpackFlightHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  private getOrBuildJetpackLoopBuffer(rawDecoded: AudioBuffer): {
    buffer: AudioBuffer;
    startOffset: number;
    loopStart: number;
    loopEnd: number;
  } {
    if (this.jetpackLoopBuffer && this.jetpackLoopBounds) {
      return {
        buffer: this.jetpackLoopBuffer,
        ...this.jetpackLoopBounds,
      };
    }

    const sr = rawDecoded.sampleRate;
    const ch0 = rawDecoded.getChannelData(0);

    // 1. Skip leading silence (~0.26s) so ignition syncs tightly with takeoff
    let firstAudibleSample = 0;
    for (let i = 0; i < ch0.length; i++) {
      if (Math.abs(ch0[i]) > 0.015) {
        firstAudibleSample = i;
        break;
      }
    }
    const startOffset = Math.max(0, firstAudibleSample / sr - 0.01);

    // 2. Cut before the trailing fade-out and silence (~5.10s out of 6.57s)
    const fallbackEndSec = Math.min(rawDecoded.duration - 0.15, Math.max(startOffset + 1.5, 5.10));
    let lastStrongSample = Math.floor(fallbackEndSec * sr);
    const windowLen = Math.floor(0.05 * sr);
    for (let endIdx = rawDecoded.length - windowLen; endIdx > firstAudibleSample + sr; endIdx -= Math.floor(windowLen / 2)) {
      let sumSq = 0;
      for (let k = 0; k < windowLen; k++) {
        const s = ch0[endIdx + k];
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / windowLen);
      if (rms >= 0.22) {
        lastStrongSample = Math.min(endIdx + Math.floor(windowLen * 0.5), Math.floor(5.12 * sr));
        break;
      }
    }

    const loopStartTarget = Math.min(lastStrongSample - Math.floor(1.2 * sr), Math.floor((startOffset + 0.62) * sr));
    const loopStartSample = Math.max(firstAudibleSample + Math.floor(0.35 * sr), loopStartTarget);
    const loopEndSample = Math.max(loopStartSample + Math.floor(1.5 * sr), lastStrongSample);

    // 3. Build a cloned buffer with an 80ms equal-power crossfade at the loop boundary for zero-click seamless looping
    if (this.ctx) {
      try {
        const fadeSamples = Math.min(Math.floor(0.08 * sr), Math.floor((loopEndSample - loopStartSample) * 0.15));
        const loopBuf = this.ctx.createBuffer(rawDecoded.numberOfChannels, loopEndSample, sr);
        for (let c = 0; c < rawDecoded.numberOfChannels; c++) {
          const src = rawDecoded.getChannelData(c);
          const dst = loopBuf.getChannelData(c);
          dst.set(src.subarray(0, loopEndSample));

          // Crossfade the final fadeSamples leading into loopEndSample with the samples just before loopStartSample
          if (loopStartSample >= fadeSamples) {
            for (let i = 0; i < fadeSamples; i++) {
              const t = i / fadeSamples;
              const fadeOut = Math.cos(t * Math.PI * 0.5);
              const fadeIn = Math.sin(t * Math.PI * 0.5);
              const tailIdx = loopEndSample - fadeSamples + i;
              const headIdx = loopStartSample - fadeSamples + i;
              dst[tailIdx] = src[tailIdx] * fadeOut + src[headIdx] * fadeIn;
            }
          }
        }

        const bounds = {
          startOffset,
          loopStart: loopStartSample / sr,
          loopEnd: loopEndSample / sr,
        };
        this.jetpackLoopBuffer = loopBuf;
        this.jetpackLoopBounds = bounds;
        return { buffer: loopBuf, ...bounds };
      } catch {
        // Fallback to raw buffer bounds
      }
    }

    return {
      buffer: rawDecoded,
      startOffset,
      loopStart: loopStartSample / sr,
      loopEnd: loopEndSample / sr,
    };
  }

  public playJetpackIgnite(resumeLoopOnly: boolean = false) {
    this.stopJetpackFlight();
    this.emitCue({ kind: 'jetpackIgnite', resumeLoopOnly });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(JETPACK_FLIGHT_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.38));

    if (this.ctx && state.decodedBuffer) {
      try {
        const { buffer, startOffset, loopStart, loopEnd } = this.getOrBuildJetpackLoopBuffer(state.decodedBuffer);
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = loopStart;
        source.loopEnd = loopEnd;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.jetpackFlightSource === source) {
            this.jetpackFlightSource = null;
            this.jetpackFlightGain = null;
          }
        };
        this.jetpackFlightSource = source;
        this.jetpackFlightGain = gain;
        source.start(this.ctx.currentTime, resumeLoopOnly ? loopStart : startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(JETPACK_FLIGHT_AUDIO_URL);
        audio.volume = effectiveGain;
        const seekStart = () => {
          try {
            audio.currentTime = resumeLoopOnly ? 0.88 : 0.26;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekStart();
        } else {
          audio.addEventListener('loadedmetadata', seekStart, { once: true });
        }
        audio.addEventListener('timeupdate', () => {
          // Loop strictly inside the active rocket roar before the trailing fade/silence
          if (audio.currentTime >= 4.98) {
            try {
              audio.currentTime = 0.88;
            } catch {
              // ignore
            }
          }
        });
        audio.addEventListener('ended', () => {
          if (this.jetpackFlightHtmlAudio === audio) {
            try {
              audio.currentTime = 0.88;
              void audio.play().catch(() => {});
            } catch {
              this.jetpackFlightHtmlAudio = null;
            }
          }
        });
        this.jetpackFlightHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playVenSignHit() {
    this.emitCue({ kind: 'venSignHit' });
    this.playClip(VEN_SIGN_HIT_AUDIO_URL, 1.0);
  }

  public playJetpackBump() {
    this.emitCue({ kind: 'jetpackBump' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.16);
      gain.gain.setValueAtTime(0.24 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    } catch {
      // Ignore audio lock
    }
  }

  public playNetWhoosh() {
    this.emitCue({ kind: 'netWhooshSynth' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(NET_WHOOSH_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.008) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.02);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(NET_WHOOSH_AUDIO_URL);
        audio.volume = effectiveGain;
        const seekToWhoosh = () => {
          try {
            audio.currentTime = 0.26;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToWhoosh();
        } else {
          audio.addEventListener('loadedmetadata', seekToWhoosh, { once: true });
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playHit() {
    this.playClip(DEFAULT_HIT_AUDIO_URL);
  }

  public playHockeyPuckHit() {
    this.playClip(HOCKEY_PUCK_HIT_AUDIO_URL);
  }

  public playAstronautLand() {
    this.emitCue({ kind: 'astronautLand' });
    this.playClip(ASTRO_LAND_AUDIO_URL, 1.0);
  }

  public playAstronautWarpEnter() {
    this.emitCue({ kind: 'astronautWarpEnter' });
    this.playClip(ASTRO_WARP_ENTER_AUDIO_URL, 1.65);
  }

  public playAstronautWarpOut() {
    this.emitCue({ kind: 'astronautWarpOut' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(ASTRO_WARP_OUT_AUDIO_URL);
    const effectiveGain = Math.max(0, this.volume * 1.65);

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.015) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.005);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(ASTRO_WARP_OUT_AUDIO_URL);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        const seekToWarpOut = () => {
          try {
            audio.currentTime = 0.24;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToWarpOut();
        } else {
          audio.addEventListener('loadedmetadata', seekToWarpOut, { once: true });
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playCerealKillerHurt() {
    if (!this.enabled) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastCerealKillerHurtAt < 260) return;
    this.lastCerealKillerHurtAt = now;
    const url =
      CEREAL_KILLER_HURT_AUDIO_URLS[
        Math.floor(Math.random() * CEREAL_KILLER_HURT_AUDIO_URLS.length)
      ];
    this.playClip(url, 0.92);
  }

  public playLaptopSmack() {
    this.emitCue({ kind: 'laptopSmack' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // Crisp metallic slap snap
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'square';
      snapOsc.frequency.setValueAtTime(520, t);
      snapOsc.frequency.exponentialRampToValueAtTime(95, t + 0.09);
      snapGain.gain.setValueAtTime(0.24 * this.volume, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      snapOsc.connect(snapGain);
      snapGain.connect(this.ctx.destination);
      snapOsc.start(t);
      snapOsc.stop(t + 0.1);

      // Heavy low body thud
      const thudOsc = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thudOsc.type = 'triangle';
      thudOsc.frequency.setValueAtTime(175, t);
      thudOsc.frequency.exponentialRampToValueAtTime(38, t + 0.18);
      thudGain.gain.setValueAtTime(0.32 * this.volume, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      thudOsc.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      thudOsc.start(t);
      thudOsc.stop(t + 0.19);
    } catch {
      // safe catch
    }
  }

  public playWrenchSmack() {
    this.playClip(WRENCH_HIT_AUDIO_URL);
  }

  public playBeamPlace() {
    this.playClip(BEAM_PLACE_AUDIO_URL);
  }

  public playBeamHit() {
    this.playClip(BEAM_HIT_AUDIO_URL);
  }

  public playCoffeeSip() {
    this.playClip(COFFEE_DRINK_AUDIO_URL);
  }

  public playTaserZap() {
    this.emitCue({ kind: 'taserZap' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // High-voltage rapid electric pulse crackle
      for (let i = 0; i < 4; i++) {
        const pulseStart = t + i * 0.045;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 780 : 520, pulseStart);
        osc.frequency.exponentialRampToValueAtTime(190, pulseStart + 0.04);

        gain.gain.setValueAtTime(0.14 * this.volume, pulseStart);
        gain.gain.exponentialRampToValueAtTime(0.001, pulseStart + 0.042);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(pulseStart);
        osc.stop(pulseStart + 0.044);
      }
    } catch {
      // safe catch
    }
  }

  public playBatonHit() {
    this.playClip(BATON_HIT_AUDIO_URL);
  }

  public playPoliceFreeze() {
    this.playClip(POLICE_FREEZE_AUDIO_URL);
  }

  public playAudienceClap() {
    this.playClip(AUDIENCE_CLAP_AUDIO_URL);
  }

  public playLightningStrike() {
    this.playClip(LIGHTNING_STRIKE_AUDIO_URL);
  }

  public playCarHorn() {
    this.emitCue({ kind: 'carHorn' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // Dual-tone car horn ("BEEP-BEEP!") + quick tire screech approach
      const honks = [
        { start: 0, dur: 0.11 },
        { start: 0.15, dur: 0.16 },
      ];
      honks.forEach(({ start, dur }) => {
        if (!this.ctx) return;
        [415, 523.25].forEach((freq) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t + start);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1700, t + start);
          gain.gain.setValueAtTime(0.001, t + start);
          gain.gain.linearRampToValueAtTime(0.11 * this.volume, t + start + 0.015);
          gain.gain.setValueAtTime(0.11 * this.volume, t + start + dur - 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, t + start + dur);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t + start);
          osc.stop(t + start + dur + 0.01);
        });
      });

      // Subtle rising engine/tire rush during the 0.36s approach
      const rushOsc = this.ctx.createOscillator();
      const rushGain = this.ctx.createGain();
      rushOsc.type = 'triangle';
      rushOsc.frequency.setValueAtTime(85, t);
      rushOsc.frequency.exponentialRampToValueAtTime(210, t + 0.36);
      rushGain.gain.setValueAtTime(0.08 * this.volume, t);
      rushGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      rushOsc.connect(rushGain);
      rushGain.connect(this.ctx.destination);
      rushOsc.start(t);
      rushOsc.stop(t + 0.39);
    } catch {
      // safe catch
    }
  }

  public playCarCrash() {
    this.emitCue({ kind: 'carCrash' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // Heavy low-end bumper smash thump
      const thump = this.ctx.createOscillator();
      const thumpGain = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(140, t);
      thump.frequency.exponentialRampToValueAtTime(34, t + 0.28);
      thumpGain.gain.setValueAtTime(0.45 * this.volume, t);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      thump.connect(thumpGain);
      thumpGain.connect(this.ctx.destination);
      thump.start(t);
      thump.stop(t + 0.34);

      // Metallic crunch + glass shatter noise burst
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.42);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const env = Math.exp(-i / (sampleRate * 0.12));
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const crunchFilter = this.ctx.createBiquadFilter();
      crunchFilter.type = 'bandpass';
      crunchFilter.frequency.setValueAtTime(950, t);
      crunchFilter.Q.setValueAtTime(0.9, t);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.42 * this.volume, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

      noise.connect(crunchFilter);
      crunchFilter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start(t);

      // High-pitched tire skid tail after crash
      const skidOsc = this.ctx.createOscillator();
      const skidGain = this.ctx.createGain();
      skidOsc.type = 'sawtooth';
      skidOsc.frequency.setValueAtTime(1320, t + 0.05);
      skidOsc.frequency.exponentialRampToValueAtTime(760, t + 0.36);
      skidGain.gain.setValueAtTime(0.07 * this.volume, t + 0.05);
      skidGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      skidOsc.connect(skidGain);
      skidGain.connect(this.ctx.destination);
      skidOsc.start(t + 0.05);
      skidOsc.stop(t + 0.39);
    } catch {
      // safe catch
    }
  }

  public playSlideClick() {
    this.emitCue({ kind: 'slideClick' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1100, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.035);
      gain.gain.setValueAtTime(0.16 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.045);
    } catch {
      // safe catch
    }
  }

  public playCornerHit() {
    this.emitCue({ kind: 'cornerHit' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 triumphant chord
      const t = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.04);

        gain.gain.setValueAtTime(0.18 * this.volume, t + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.04 + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + idx * 0.04);
        osc.stop(t + idx * 0.04 + 0.6);
      });
    } catch {
      // safe catch
    }
  }

  public playPowerUp() {
    this.emitCue({ kind: 'powerUp' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [440, 554.37, 659.25, 880];
      const t = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + idx * 0.05);

        gain.gain.setValueAtTime(0.1 * this.volume, t + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + idx * 0.05);
        osc.stop(t + idx * 0.05 + 0.2);
      });
    } catch {
      // safe catch
    }
  }

  public playShotgunReload() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastShotgunReloadAt < 180) return;
    this.lastShotgunReloadAt = now;
    this.playClip(SHOTGUN_RELOAD_AUDIO_URL, 1.35);
  }

  public playShotgunBlast() {
    this.emitCue({ kind: 'shotgunBlast' });
    // Skip the 1.13s silent lead-in so the gunshot transient hits on the exact frame pellets & recoil fire
    this.playClip(SHOTGUN_FIRE_AUDIO_URL, 0.85, 1.13, false);
  }

  public playBazookaFire() {
    this.emitCue({ kind: 'shootFallback' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.34);
      gain.gain.setValueAtTime(0.18 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);

      const bufLen = Math.floor(this.ctx.sampleRate * 0.32);
      const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(620, t);
      filter.frequency.exponentialRampToValueAtTime(220, t + 0.32);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.15 * this.volume, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.32);
    } catch {
      // ignore audio lock
    }
  }

  public playBazookaExplosion() {
    this.playJetpackExplosion();
  }

  public playKendoFocus() {
    this.emitCue({ kind: 'kendoFocus' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, t);
      osc.frequency.exponentialRampToValueAtTime(1760, t + 0.16);
      gain.gain.setValueAtTime(0.06 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    } catch {
      // ignore audio lock
    }
  }

  public playKendoStrike(hit: boolean = true) {
    if (hit) {
      this.playClip(KENDO_HIT_AUDIO_URL, 1.0);
      return;
    }

    this.emitCue({ kind: 'kendoStrike', hit: false });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // Crisp bamboo shinai wind slash whoosh on miss
      const whooshLen = Math.floor(this.ctx.sampleRate * 0.15);
      const whooshBuf = this.ctx.createBuffer(1, whooshLen, this.ctx.sampleRate);
      const wData = whooshBuf.getChannelData(0);
      for (let i = 0; i < whooshLen; i++) {
        wData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / whooshLen, 1.5);
      }
      const whooshSrc = this.ctx.createBufferSource();
      whooshSrc.buffer = whooshBuf;
      const wFilter = this.ctx.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.frequency.setValueAtTime(2400, t);
      wFilter.frequency.exponentialRampToValueAtTime(750, t + 0.14);
      wFilter.Q.value = 2.0;
      const wGain = this.ctx.createGain();
      wGain.gain.setValueAtTime(0.26 * this.volume, t);
      wGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      whooshSrc.connect(wFilter);
      wFilter.connect(wGain);
      wGain.connect(this.ctx.destination);
      whooshSrc.start(t);
    } catch {
      // ignore audio lock
    }
  }

  public playKendoBlock() {
    this.playClip(KENDO_BLOCK_AUDIO_URL, 1.0);
  }

  public playButterflyCatch() {
    this.playClip(BUG_COLLECT_AUDIO_URL);
  }

  public playBeeCatch() {
    this.playClip(BUG_COLLECT_AUDIO_URL);
  }

  public playTagIn() {
    this.playClip(TAG_IN_AUDIO_URL);
  }

  public playElimination() {
    this.playClip(KILL_SOUND_AUDIO_URL);
  }

  public stopJetpackDeath() {
    if (this.jetpackDeathSource || this.jetpackDeathHtmlAudio) {
      this.emitCue({ kind: 'stopJetpackDeath' });
    }
    if (this.jetpackDeathSource) {
      try {
        this.jetpackDeathSource.stop();
        this.jetpackDeathSource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.jetpackDeathSource = null;
    }
    if (this.jetpackDeathGain) {
      try {
        this.jetpackDeathGain.disconnect();
      } catch {
        // ignore
      }
      this.jetpackDeathGain = null;
    }
    if (this.jetpackDeathHtmlAudio) {
      try {
        this.jetpackDeathHtmlAudio.pause();
        this.jetpackDeathHtmlAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.jetpackDeathHtmlAudio = null;
    }
  }

  public playJetpackDeath() {
    this.stopJetpackDeath();
    this.emitCue({ kind: 'jetpackDeath' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(JETPACK_DEATH_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        // Trim leading silence (~0.26s) so "OH MY GOD!" begins immediately before the death animation
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.015) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.015);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.jetpackDeathSource === source) {
            this.jetpackDeathSource = null;
            this.jetpackDeathGain = null;
          }
        };
        this.jetpackDeathSource = source;
        this.jetpackDeathGain = gain;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(JETPACK_DEATH_AUDIO_URL);
        audio.volume = effectiveGain;
        const seekStart = () => {
          try {
            audio.currentTime = 0.29;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekStart();
        } else {
          audio.addEventListener('loadedmetadata', seekStart, { once: true });
        }
        audio.addEventListener(
          'ended',
          () => {
            if (this.jetpackDeathHtmlAudio === audio) {
              this.jetpackDeathHtmlAudio = null;
            }
          },
          { once: true }
        );
        this.jetpackDeathHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playJetpackExplosion() {
    this.emitCue({ kind: 'jetpackExplosion' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(JETPACK_EXPLOSION_AUDIO_URL);
    // Clip is mastered above 0dBFS; scale slightly so it punches hard without clipping mix
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.72));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.015) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.005);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(JETPACK_EXPLOSION_AUDIO_URL);
        audio.volume = effectiveGain;
        const seekStart = () => {
          try {
            audio.currentTime = 0.11;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekStart();
        } else {
          audio.addEventListener('loadedmetadata', seekStart, { once: true });
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playVictory() {
    this.emitCue({ kind: 'victory' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const melody = [
        { note: 523.25, dur: 0.12, del: 0 },
        { note: 523.25, dur: 0.12, del: 0.12 },
        { note: 523.25, dur: 0.12, del: 0.24 },
        { note: 659.25, dur: 0.35, del: 0.36 },
        { note: 587.33, dur: 0.2, del: 0.72 },
        { note: 783.99, dur: 0.6, del: 0.95 },
      ];
      const t = this.ctx.currentTime;

      melody.forEach(({ note, dur, del }) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, t + del);

        gain.gain.setValueAtTime(0.2 * this.volume, t + del);
        gain.gain.exponentialRampToValueAtTime(0.001, t + del + dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + del);
        osc.stop(t + del + dur);
      });
    } catch {
      // safe catch
    }
  }
  public stopBritanniaVictory() {
    if (this.britanniaVictorySource || this.britanniaVictoryHtmlAudio) {
      this.emitCue({ kind: 'stopBritanniaVictory' });
    }
    if (this.britanniaVictorySource) {
      try {
        this.britanniaVictorySource.stop();
        this.britanniaVictorySource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.britanniaVictorySource = null;
    }
    if (this.britanniaVictoryGain) {
      try {
        this.britanniaVictoryGain.disconnect();
      } catch {
        // ignore
      }
      this.britanniaVictoryGain = null;
    }
    if (this.britanniaVictoryHtmlAudio) {
      try {
        this.britanniaVictoryHtmlAudio.pause();
        this.britanniaVictoryHtmlAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.britanniaVictoryHtmlAudio = null;
    }
  }

  public playBritanniaVictory() {
    this.stopBritanniaVictory();
    this.emitCue({ kind: 'britanniaVictory' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(BRITANNIA_VICTORY_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.006) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.04);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.britanniaVictorySource === source) {
            this.britanniaVictorySource = null;
            this.britanniaVictoryGain = null;
          }
        };
        this.britanniaVictorySource = source;
        this.britanniaVictoryGain = gain;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(BRITANNIA_VICTORY_AUDIO_URL);
        audio.volume = effectiveGain;
        const seekToFanfare = () => {
          try {
            audio.currentTime = 10.5;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToFanfare();
        } else {
          audio.addEventListener('loadedmetadata', seekToFanfare, { once: true });
        }
        audio.addEventListener(
          'ended',
          () => {
            if (this.britanniaVictoryHtmlAudio === audio) {
              this.britanniaVictoryHtmlAudio = null;
            }
          },
          { once: true }
        );
        this.britanniaVictoryHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public stopCerealKillerVictory() {
    if (this.cerealKillerVictorySource || this.cerealKillerVictoryHtmlAudio) {
      this.emitCue({ kind: 'stopCerealKillerVictory' });
    }
    if (this.cerealKillerVictorySource) {
      const src = this.cerealKillerVictorySource;
      this.cerealKillerVictorySource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore if already stopped
      }
    }
    if (this.cerealKillerVictoryGain) {
      const g = this.cerealKillerVictoryGain;
      this.cerealKillerVictoryGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.cerealKillerVictoryHtmlAudio) {
      const audio = this.cerealKillerVictoryHtmlAudio;
      this.cerealKillerVictoryHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // ignore
      }
    }
    if (this.cerealKillerVictoryOnEnded) {
      const cb = this.cerealKillerVictoryOnEnded;
      this.cerealKillerVictoryOnEnded = null;
      cb();
    }
  }

  public playCerealKillerVictory(onEnded?: () => void, forcedUrl?: string): boolean {
    const url =
      forcedUrl ||
      CEREAL_KILLER_VICTORY_AUDIO_URLS[
        Math.floor(Math.random() * CEREAL_KILLER_VICTORY_AUDIO_URLS.length)
      ];
    this.stopCerealKillerVictory();
    this.emitCue({ kind: 'cerealKillerVictory', url });
    if (!this.enabled) return false;
    this.initCtx();

    const state = this.getClipState(url);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));
    this.cerealKillerVictoryOnEnded = onEnded ?? null;

    const triggerEnded = () => {
      if (this.cerealKillerVictoryOnEnded) {
        const cb = this.cerealKillerVictoryOnEnded;
        this.cerealKillerVictoryOnEnded = null;
        cb();
      }
    };

    if (this.ctx && state.decodedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.cerealKillerVictorySource === source) {
            this.cerealKillerVictorySource = null;
            this.cerealKillerVictoryGain = null;
            triggerEnded();
          }
        };
        this.cerealKillerVictorySource = source;
        this.cerealKillerVictoryGain = gain;
        source.start(this.ctx.currentTime);
        return true;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(url);
        audio.volume = effectiveGain;
        audio.addEventListener(
          'ended',
          () => {
            if (this.cerealKillerVictoryHtmlAudio === audio) {
              this.cerealKillerVictoryHtmlAudio = null;
              triggerEnded();
            }
          },
          { once: true }
        );
        this.cerealKillerVictoryHtmlAudio = audio;
        void audio.play().catch(() => {
          if (this.cerealKillerVictoryHtmlAudio === audio) {
            this.cerealKillerVictoryHtmlAudio = null;
          }
          triggerEnded();
        });
        return true;
      } catch {
        this.cerealKillerVictoryOnEnded = null;
      }
    }
    this.cerealKillerVictoryOnEnded = null;
    return false;
  }

  public stopDentistBagSearch() {
    if (this.dentistBagSource || this.dentistBagHtmlAudio) {
      this.emitCue({ kind: 'stopDentistBagSearch' });
    }
    if (this.dentistBagSource) {
      try {
        this.dentistBagSource.stop();
        this.dentistBagSource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.dentistBagSource = null;
    }
    if (this.dentistBagGain) {
      try {
        this.dentistBagGain.disconnect();
      } catch {
        // ignore
      }
      this.dentistBagGain = null;
    }
    if (this.dentistBagHtmlAudio) {
      try {
        this.dentistBagHtmlAudio.pause();
        this.dentistBagHtmlAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.dentistBagHtmlAudio = null;
    }
  }

  public playDentistBagSearch(targetDuration: number = 1.75) {
    this.stopDentistBagSearch();
    this.emitCue({ kind: 'dentistBagSearch', targetDuration });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(CURING_LIGHT_BAG_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));
    const safeTargetDur = Math.max(0.45, targetDuration);

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.015) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.01);
        const audibleDuration = Math.max(0.5, buf.duration - startOffset);
        // Sync rummaging pace smoothly with the active bag-search duration
        const rate = Math.min(2.55, Math.max(1.25, audibleDuration / safeTargetDur));

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        source.playbackRate.setValueAtTime(rate, this.ctx.currentTime);
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.dentistBagSource === source) {
            this.dentistBagSource = null;
            this.dentistBagGain = null;
          }
        };
        this.dentistBagSource = source;
        this.dentistBagGain = gain;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(CURING_LIGHT_BAG_AUDIO_URL);
        audio.volume = effectiveGain;
        audio.playbackRate = Math.min(2.55, Math.max(1.25, 4.37 / safeTargetDur));
        const seekAudibleStart = () => {
          try {
            audio.currentTime = 0.12;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekAudibleStart();
        } else {
          audio.addEventListener('loadedmetadata', seekAudibleStart, { once: true });
        }
        audio.addEventListener(
          'ended',
          () => {
            if (this.dentistBagHtmlAudio === audio) {
              this.dentistBagHtmlAudio = null;
            }
          },
          { once: true }
        );
        this.dentistBagHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playCuringLightStart() {
    this.stopDentistBagSearch();
    if (!this.enabled) return;
    this.playClip(CURING_LIGHT_EQUIP_AUDIO_URL);
  }

  public playCuringLightFirstHit() {
    if (!this.enabled) return;
    this.playClip(CURING_LIGHT_FIRST_HIT_AUDIO_URL);
  }

  public playCuringLightTick() {
    this.emitCue({ kind: 'curingLightTick' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // Laser / photon curing zap
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(840, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.07);
      gain.gain.setValueAtTime(0.15 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } catch {
      // safe catch
    }
  }

  public playCuringLightEnd() {
    this.emitCue({ kind: 'curingLightEnd' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // Dual completion beeps
      [0, 0.09].forEach((delay) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.5, t + delay);
        gain.gain.setValueAtTime(0.16 * this.volume, t + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + delay);
        osc.stop(t + delay + 0.06);
      });
    } catch {
      // safe catch
    }
  }

  public playProbeThrust() {
    if (!this.enabled) return;
    this.playClip(PROBE_STAB_AUDIO_URL);
  }

  public playCarpenterNailHit() {
    if (!this.enabled) return;
    this.playClip(CARPENTER_NAIL_HIT_AUDIO_URL);
  }

  public playCarpenterHammerHit(isFinalStrike: boolean = false) {
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(CARPENTER_HAMMER_HIT_AUDIO_URL);
    const effectiveGain = Math.max(0, this.volume * (isFinalStrike ? 1.25 : 1.08));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        if (this.carpenterHammerStartOffsetSec === null) {
          const ch0 = buf.getChannelData(0);
          const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null;
          let firstAudibleSample = 0;
          for (let i = 0; i < ch0.length; i++) {
            const amp = ch1 ? Math.max(Math.abs(ch0[i]), Math.abs(ch1[i])) : Math.abs(ch0[i]);
            if (amp > 0.025) {
              firstAudibleSample = i;
              break;
            }
          }
          this.carpenterHammerStartOffsetSec = Math.max(
            0,
            firstAudibleSample / buf.sampleRate - 0.002
          );
        }

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        source.playbackRate.value = isFinalStrike ? 0.96 : 1.0;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(this.ctx.currentTime, this.carpenterHammerStartOffsetSec);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(CARPENTER_HAMMER_HIT_AUDIO_URL);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        const seekToImpact = () => {
          try {
            audio.currentTime = 0.056;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToImpact();
        } else {
          audio.addEventListener('loadedmetadata', seekToImpact, { once: true });
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playMilkThrow() {
    this.emitCue({ kind: 'milkThrow' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(75, t + 0.16);
      gain.gain.setValueAtTime(0.18 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch {
      // ignore
    }
  }

  public playMilkSplash() {
    this.emitCue({ kind: 'milkSplash' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Plastic jug thud
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(175, t);
      thud.frequency.exponentialRampToValueAtTime(52, t + 0.14);
      thudGain.gain.setValueAtTime(0.24 * this.volume, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      thud.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      thud.start(t);
      thud.stop(t + 0.16);

      // Liquid splash burst (bandpass white noise)
      const len = Math.floor(this.ctx.sampleRate * 0.22);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.38));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, t);
      filter.frequency.exponentialRampToValueAtTime(420, t + 0.22);
      filter.Q.value = 1.1;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.28 * this.volume, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(t);
    } catch {
      // ignore
    }
  }
  public playSpoonPutAway() {
    if (!this.enabled) return;
    this.playClip(CURING_LIGHT_EQUIP_AUDIO_URL);
  }

  public isCerealKillerSpoonLoopPlaying(): boolean {
    return Boolean(this.cerealKillerSpoonLoopSource || this.cerealKillerSpoonLoopHtmlAudio);
  }

  public stopCerealKillerSpoonLoop() {
    if (this.cerealKillerSpoonLoopSource || this.cerealKillerSpoonLoopHtmlAudio) {
      this.emitCue({ kind: 'stopCerealKillerSpoonLoop' });
    }
    if (this.cerealKillerSpoonLoopSource) {
      try {
        this.cerealKillerSpoonLoopSource.stop();
        this.cerealKillerSpoonLoopSource.disconnect();
      } catch {
        // ignore
      }
      this.cerealKillerSpoonLoopSource = null;
    }
    if (this.cerealKillerSpoonLoopGain) {
      try {
        this.cerealKillerSpoonLoopGain.disconnect();
      } catch {
        // ignore
      }
      this.cerealKillerSpoonLoopGain = null;
    }
    if (this.cerealKillerSpoonLoopHtmlAudio) {
      try {
        this.cerealKillerSpoonLoopHtmlAudio.pause();
        this.cerealKillerSpoonLoopHtmlAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.cerealKillerSpoonLoopHtmlAudio = null;
    }
  }

  public startCerealKillerSpoonLoop() {
    this.emitCue({ kind: 'startCerealKillerSpoonLoop' });
    if (!this.enabled) return;
    if (this.isCerealKillerSpoonLoopPlaying()) return;
    this.initCtx();

    const state = this.getClipState(CEREAL_KILLER_SPOON_LOOP_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));

    if (this.ctx && state.decodedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        source.loop = true;
        const loopStartSec = Math.min(1.0, state.decodedBuffer.duration * 0.3);
        source.loopStart = loopStartSec;
        source.loopEnd = state.decodedBuffer.duration;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.cerealKillerSpoonLoopSource === source) {
            this.cerealKillerSpoonLoopSource = null;
            this.cerealKillerSpoonLoopGain = null;
          }
        };
        this.cerealKillerSpoonLoopSource = source;
        this.cerealKillerSpoonLoopGain = gain;
        source.start(this.ctx.currentTime, 0);
        return;
      } catch {
        // Fall through to HTMLAudioElement
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(CEREAL_KILLER_SPOON_LOOP_AUDIO_URL);
        audio.volume = effectiveGain;
        audio.loop = false;
        const loopStartSec = 1.0;
        audio.addEventListener('timeupdate', () => {
          if (audio.duration && audio.currentTime >= audio.duration - 0.08) {
            audio.currentTime = loopStartSec;
            void audio.play().catch(() => {});
          }
        });
        audio.addEventListener(
          'ended',
          () => {
            if (this.cerealKillerSpoonLoopHtmlAudio === audio) {
              audio.currentTime = loopStartSec;
              void audio.play().catch(() => {});
            }
          }
        );
        this.cerealKillerSpoonLoopHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public isHaniwaScrapeLoopPlaying(): boolean {
    return Boolean(this.haniwaScrapeLoopSource || this.haniwaScrapeLoopHtmlAudio);
  }

  public stopHaniwaScrapeLoop() {
    if (this.haniwaScrapeLoopSource || this.haniwaScrapeLoopHtmlAudio) {
      this.emitCue({ kind: 'stopHaniwaScrapeLoop' });
    }
    if (this.haniwaScrapeLoopSource && this.ctx) {
      const elapsed = Math.max(0, this.ctx.currentTime - this.haniwaScrapeStartCtxTime);
      const dur = this.haniwaScrapeDurationSec > 0 ? this.haniwaScrapeDurationSec : 4.62;
      this.haniwaScrapeOffsetSec = (this.haniwaScrapeOffsetSec + elapsed) % dur;
    }
    if (this.haniwaScrapeLoopSource) {
      try {
        this.haniwaScrapeLoopSource.stop();
        this.haniwaScrapeLoopSource.disconnect();
      } catch {
        // ignore
      }
      this.haniwaScrapeLoopSource = null;
    }
    if (this.haniwaScrapeLoopGain) {
      try {
        this.haniwaScrapeLoopGain.disconnect();
      } catch {
        // ignore
      }
      this.haniwaScrapeLoopGain = null;
    }
    if (this.haniwaScrapeLoopHtmlAudio) {
      try {
        if (Number.isFinite(this.haniwaScrapeLoopHtmlAudio.currentTime)) {
          this.haniwaScrapeOffsetSec = this.haniwaScrapeLoopHtmlAudio.currentTime;
        }
        this.haniwaScrapeLoopHtmlAudio.pause();
      } catch {
        // ignore
      }
      this.haniwaScrapeLoopHtmlAudio = null;
    }
  }

  public startHaniwaScrapeLoop() {
    if (this.isHaniwaScrapeLoopPlaying()) return;
    this.emitCue({ kind: 'startHaniwaScrapeLoop' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(HANIWA_SCRAPE_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.55));

    if (this.ctx && state.decodedBuffer) {
      try {
        const dur = state.decodedBuffer.duration || 4.62;
        this.haniwaScrapeDurationSec = dur;
        const startOffset = ((this.haniwaScrapeOffsetSec % dur) + dur) % dur;
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        source.loop = true;
        source.loopStart = 0;
        source.loopEnd = dur;
        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(effectiveGain, now + 0.018);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.haniwaScrapeLoopSource === source) {
            this.haniwaScrapeLoopSource = null;
            this.haniwaScrapeLoopGain = null;
          }
        };
        this.haniwaScrapeLoopSource = source;
        this.haniwaScrapeLoopGain = gain;
        this.haniwaScrapeStartCtxTime = now;
        source.start(now, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(HANIWA_SCRAPE_AUDIO_URL);
        audio.volume = effectiveGain;
        audio.loop = true;
        const startOffset = this.haniwaScrapeOffsetSec;
        if (startOffset > 0) {
          audio.addEventListener(
            'loadedmetadata',
            () => {
              if (audio.duration > 0) {
                audio.currentTime = startOffset % audio.duration;
              }
            },
            { once: true }
          );
        }
        this.haniwaScrapeLoopHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public isDanishLegoLoopPlaying(): boolean {
    return Boolean(this.danishLegoLoopSource || this.danishLegoLoopHtmlAudio);
  }

  public stopDanishLegoLoop() {
    if (this.danishLegoLoopSource || this.danishLegoLoopHtmlAudio) {
      this.emitCue({ kind: 'stopDanishLegoLoop' });
    }
    if (this.danishLegoLoopSource && this.ctx) {
      const elapsed = Math.max(0, this.ctx.currentTime - this.danishLegoStartCtxTime);
      const dur = this.danishLegoDurationSec > 0 ? this.danishLegoDurationSec : 2.5;
      this.danishLegoOffsetSec = (this.danishLegoOffsetSec + elapsed) % dur;
    }
    if (this.danishLegoLoopSource) {
      try {
        this.danishLegoLoopSource.stop();
        this.danishLegoLoopSource.disconnect();
      } catch {
        // ignore
      }
      this.danishLegoLoopSource = null;
    }
    if (this.danishLegoLoopGain) {
      try {
        this.danishLegoLoopGain.disconnect();
      } catch {
        // ignore
      }
      this.danishLegoLoopGain = null;
    }
    if (this.danishLegoLoopHtmlAudio) {
      try {
        if (Number.isFinite(this.danishLegoLoopHtmlAudio.currentTime)) {
          this.danishLegoOffsetSec = this.danishLegoLoopHtmlAudio.currentTime;
        }
        this.danishLegoLoopHtmlAudio.pause();
      } catch {
        // ignore
      }
      this.danishLegoLoopHtmlAudio = null;
    }
  }

  public startDanishLegoLoop() {
    if (this.isDanishLegoLoopPlaying()) return;
    this.emitCue({ kind: 'startDanishLegoLoop' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(DANISH_LEGO_LOOP_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume));

    if (this.ctx && state.decodedBuffer) {
      try {
        const dur = state.decodedBuffer.duration || 2.485;
        this.danishLegoDurationSec = dur;
        const ch0 = state.decodedBuffer.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch0.length; i++) {
          if (Math.abs(ch0[i]) > 0.01) {
            firstAudibleSample = i;
            break;
          }
        }
        const loopStartSec = Math.min(
          dur * 0.25,
          Math.max(0, firstAudibleSample / state.decodedBuffer.sampleRate)
        );
        const activeDur = Math.max(0.2, dur - loopStartSec);
        const startOffset =
          loopStartSec +
          (((Math.max(0, this.danishLegoOffsetSec - loopStartSec)) % activeDur) + activeDur) %
            activeDur;
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        source.loop = true;
        source.loopStart = loopStartSec;
        source.loopEnd = dur;
        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(effectiveGain, now + 0.015);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.danishLegoLoopSource === source) {
            this.danishLegoLoopSource = null;
            this.danishLegoLoopGain = null;
          }
        };
        this.danishLegoLoopSource = source;
        this.danishLegoLoopGain = gain;
        this.danishLegoStartCtxTime = now;
        source.start(now, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement
      }
    } else if (this.ctx && !state.loadingPromise) {
      void this.preloadClip(DANISH_LEGO_LOOP_AUDIO_URL);
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(DANISH_LEGO_LOOP_AUDIO_URL);
        audio.volume = effectiveGain;
        audio.loop = true;
        const startOffset = this.danishLegoOffsetSec > 0.15 ? this.danishLegoOffsetSec : 0.15;
        audio.addEventListener(
          'loadedmetadata',
          () => {
            if (audio.duration > 0) {
              audio.currentTime = startOffset % audio.duration;
            }
          },
          { once: true }
        );
        this.danishLegoLoopHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playHaniwaCrumble() {
    this.emitCue({ kind: 'haniwaCrumble' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(HANIWA_DEATH_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.95));

    if (this.ctx && state.decodedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        const trimOffset = state.decodedBuffer.duration > 0.45 ? 0.22 : 0;
        source.start(this.ctx.currentTime, trimOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(HANIWA_DEATH_AUDIO_URL);
        audio.volume = effectiveGain;
        audio.addEventListener(
          'loadedmetadata',
          () => {
            if (audio.duration > 0.45) {
              audio.currentTime = 0.22;
            }
          },
          { once: true }
        );
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playDialogueBlip(speakerRole: LmsSpeakerRole) {
    this.emitCue({ kind: 'dialogueBlip', speakerRole });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      let peakGain = 0.085 * this.volume;

      if (speakerRole === 'police') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, t);
        osc.frequency.exponentialRampToValueAtTime(460, t + 0.045);
        osc.frequency.exponentialRampToValueAtTime(390, t + 0.09);
      } else if (speakerRole === 'creator') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(720, t);
        osc.frequency.exponentialRampToValueAtTime(980, t + 0.035);
        osc.frequency.exponentialRampToValueAtTime(840, t + 0.085);
        peakGain = 0.055 * this.volume;
      } else if (speakerRole === 'creator_clone') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(460, t);
        osc.frequency.exponentialRampToValueAtTime(310, t + 0.045);
        osc.frequency.exponentialRampToValueAtTime(390, t + 0.095);
        peakGain = 0.075 * this.volume;
      } else if (speakerRole === 'vengeful_thumb') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, t);
        osc.frequency.exponentialRampToValueAtTime(295, t + 0.045);
        osc.frequency.exponentialRampToValueAtTime(175, t + 0.1);
        peakGain = 0.09 * this.volume;
      } else if (speakerRole === 'britannia') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.exponentialRampToValueAtTime(360, t + 0.04);
        osc.frequency.exponentialRampToValueAtTime(245, t + 0.1);
        peakGain = 0.09 * this.volume;
      } else if (speakerRole === 'kendo') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(610, t);
        osc.frequency.exponentialRampToValueAtTime(760, t + 0.035);
        osc.frequency.exponentialRampToValueAtTime(520, t + 0.09);
        peakGain = 0.08 * this.volume;
      } else if (speakerRole === 'dentist') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(510, t);
        osc.frequency.exponentialRampToValueAtTime(690, t + 0.04);
        osc.frequency.exponentialRampToValueAtTime(560, t + 0.095);
        peakGain = 0.085 * this.volume;
      } else if (speakerRole === 'astronaut') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680, t);
        osc.frequency.exponentialRampToValueAtTime(1020, t + 0.035);
        osc.frequency.exponentialRampToValueAtTime(790, t + 0.09);
        peakGain = 0.09 * this.volume;
      } else if (speakerRole === 'jetpack') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(380, t);
        osc.frequency.exponentialRampToValueAtTime(620, t + 0.045);
        osc.frequency.exponentialRampToValueAtTime(470, t + 0.095);
        peakGain = 0.075 * this.volume;
      } else if (speakerRole === 'carpenter') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(560, t);
        osc.frequency.exponentialRampToValueAtTime(790, t + 0.035);
        osc.frequency.exponentialRampToValueAtTime(620, t + 0.09);
        peakGain = 0.088 * this.volume;
      } else if (speakerRole === 'steelworks') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(175, t);
        osc.frequency.exponentialRampToValueAtTime(245, t + 0.045);
        osc.frequency.exponentialRampToValueAtTime(150, t + 0.1);
        peakGain = 0.088 * this.volume;
      } else if (speakerRole === 'hockey') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(680, t + 0.038);
        osc.frequency.exponentialRampToValueAtTime(510, t + 0.09);
        peakGain = 0.088 * this.volume;
      } else if (speakerRole === 'batter') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(310, t);
        osc.frequency.exponentialRampToValueAtTime(490, t + 0.04);
        osc.frequency.exponentialRampToValueAtTime(370, t + 0.095);
        peakGain = 0.082 * this.volume;
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(640, t + 0.04);
        osc.frequency.exponentialRampToValueAtTime(430, t + 0.1);
      }

      gain.gain.setValueAtTime(peakGain, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.115);
    } catch {
      // safe catch
    }
  }

  public isLmsMusicPlaying(): boolean {
    return Boolean(this.lmsMusicSource || this.lmsMusicHtmlAudio);
  }

  public isLmsMusicPaused(): boolean {
    return this.lmsMusicPaused;
  }

  public pauseLmsMusic() {
    if (!this.isLmsMusicPlaying() || this.lmsMusicPaused || !this.currentLmsPairId) return;
    if (this.lmsMusicHtmlAudio) {
      this.lmsMusicOffsetSec = this.lmsMusicHtmlAudio.currentTime || this.lmsMusicOffsetSec;
    } else if (this.lmsMusicSource && this.ctx) {
      const elapsed = Math.max(0, this.ctx.currentTime - this.lmsMusicStartCtxTime);
      let nextOffset = this.lmsMusicOffsetSec + elapsed;
      const isDienation = this.currentLmsPairId === 'astronaut_vs_jetpack';
      const isNonLooping = this.currentLmsPairId === 'creator_vs_creator';
      const dur = this.lmsMusicDurationSec;
      if (dur > 0) {
        const loopDur =
          isDienation && dur > DIENATION_WINNER_START_SEC ? DIENATION_WINNER_START_SEC : dur;
        nextOffset = isNonLooping ? Math.min(dur, nextOffset) : nextOffset % loopDur;
      }
      this.lmsMusicOffsetSec = nextOffset;
    }
    this.lmsPausedPairId = this.currentLmsPairId;
    this.lmsMusicPaused = true;
    this.clearLmsAudioNodesOnly();
  }

  public resumeLmsMusic() {
    if (!this.lmsMusicPaused || !this.enabled || !this.lmsPausedPairId) return;
    const pairId = this.lmsPausedPairId;
    const offset = this.lmsMusicOffsetSec;
    this.lmsMusicPaused = false;
    this.lmsPausedPairId = null;
    this.startLmsMusic(pairId, offset, true);
  }

  private clearLmsAudioNodesOnly() {
    this.currentLmsPairId = null;
    if (this.lmsMusicSource) {
      const src = this.lmsMusicSource;
      this.lmsMusicSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore if already stopped
      }
    }
    if (this.lmsMusicGain) {
      const g = this.lmsMusicGain;
      this.lmsMusicGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.lmsMusicHtmlAudio) {
      const audio = this.lmsMusicHtmlAudio;
      this.lmsMusicHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  public syncReplayLmsMusic(
    pairId: LmsPairId | null,
    startOffsetSec: number = 0,
    forceSeekOffset: boolean = false
  ) {
    this.isDispatchingReplayCue = true;
    try {
      if (!pairId || !this.enabled) {
        if (this.isLmsMusicPlaying() || this.lmsMusicPaused) {
          this.stopLmsMusic();
        }
        return;
      }
      if (!forceSeekOffset && this.isLmsMusicPlaying() && this.currentLmsPairId === pairId) {
        return;
      }
      if (this.isLmsMusicPlaying() || this.lmsMusicPaused) {
        this.stopLmsMusic();
      }
      this.startLmsMusic(pairId, startOffsetSec);
    } finally {
      this.isDispatchingReplayCue = false;
    }
  }

  public stopLmsMusic() {
    if (this.lmsMusicSource || this.lmsMusicHtmlAudio || this.lmsMusicPaused) {
      this.emitCue({ kind: 'stopLmsMusic' });
    }
    this.lmsMusicPaused = false;
    this.lmsPausedPairId = null;
    this.lmsMusicOffsetSec = 0;
    this.lmsMusicDurationSec = 0;
    this.lmsMusicStartCtxTime = 0;
    this.clearLmsAudioNodesOnly();
  }

  public startLmsMusic(
    pairId: LmsPairId = 'cereal_killer_vs_police_guy',
    startOffsetSec: number = 0,
    isResume: boolean = false
  ) {
    if (!isResume) {
      this.emitCue({ kind: 'startLmsMusic', pairId });
    }
    if (!this.enabled) return;
    if (this.isLmsMusicPlaying()) {
      if (this.currentLmsPairId === pairId) return;
      this.clearLmsAudioNodesOnly();
    }
    this.lmsMusicPaused = false;
    this.lmsPausedPairId = null;
    this.initCtx();

    const isDienation = pairId === 'astronaut_vs_jetpack';
    const isNonLoopingLms = pairId === 'creator_vs_creator';
    const trackUrl =
      pairId === 'creator_vs_vengeful_thumb'
        ? LMS_CREATION_OF_HATRED_MUSIC_URL
        : pairId === 'creator_vs_creator'
        ? LMS_CREATOR_SELF_DOUBT_MUSIC_URL
        : pairId === 'britannia_vs_kendo'
        ? LMS_KINGS_MOUNTAIN_MUSIC_URL
        : pairId === 'cereal_killer_vs_dentist_guy'
        ? LMS_SIGHTBREAKER_MUSIC_URL
        : pairId === 'carpenter_vs_steelworks'
        ? LMS_FRY_OR_BE_FRIED_MUSIC_URL
        : pairId === 'hockey_vs_batter'
        ? LMS_PANDEMONIUM_CODA_MUSIC_URL
        : isDienation
        ? LMS_DIENATION_MUSIC_URL
        : LMS_VIGILANTE_MUSIC_URL;
    const state = this.getClipState(trackUrl);
    const lmsGainMult = isNonLoopingLms ? 1.08 : 0.95;
    const effectiveGain = Math.max(0, this.volume * lmsGainMult);
    const safeReqOffset = Math.max(0, startOffsetSec);

    if (this.ctx && state.decodedBuffer) {
      try {
        const rawDur = state.decodedBuffer.duration;
        if (isNonLoopingLms && rawDur > 0 && safeReqOffset >= rawDur) {
          this.currentLmsPairId = null;
          return;
        }
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        source.loop = !isNonLoopingLms;
        if (isDienation && rawDur > DIENATION_WINNER_START_SEC) {
          source.loopStart = 0;
          source.loopEnd = DIENATION_WINNER_START_SEC;
        }
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.lmsMusicSource === source) {
            this.lmsMusicSource = null;
            this.lmsMusicGain = null;
            this.currentLmsPairId = null;
          }
        };
        const loopDur =
          isDienation && rawDur > DIENATION_WINNER_START_SEC
            ? DIENATION_WINNER_START_SEC
            : rawDur;
        const startOffset =
          loopDur > 0 ? (isNonLoopingLms ? Math.min(rawDur - 0.02, safeReqOffset) : safeReqOffset % loopDur) : 0;
        this.lmsMusicSource = source;
        this.lmsMusicGain = gain;
        this.currentLmsPairId = pairId;
        this.lmsMusicDurationSec = rawDur;
        this.lmsMusicOffsetSec = startOffset;
        this.lmsMusicStartCtxTime = this.ctx.currentTime;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        this.lmsMusicSource = null;
        this.lmsMusicGain = null;
        this.currentLmsPairId = null;
        // Fall through to HTMLAudioElement
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(trackUrl);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        audio.loop = !isNonLoopingLms;
        const applyOffset = () => {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            this.lmsMusicDurationSec = audio.duration;
          }
          if (
            safeReqOffset > 0 &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
          ) {
            if (isNonLoopingLms && safeReqOffset >= audio.duration) {
              try {
                audio.pause();
              } catch {
                // ignore
              }
              if (this.lmsMusicHtmlAudio === audio) {
                this.lmsMusicHtmlAudio = null;
                this.currentLmsPairId = null;
              }
              return;
            }
            const loopDur =
              isDienation && audio.duration > DIENATION_WINNER_START_SEC
                ? DIENATION_WINNER_START_SEC
                : audio.duration;
            try {
              audio.currentTime = isNonLoopingLms ? safeReqOffset : safeReqOffset % loopDur;
            } catch {
              // ignore seek before ready
            }
          }
        };
        if (audio.readyState >= 1) {
          applyOffset();
        } else {
          audio.addEventListener('loadedmetadata', applyOffset, { once: true });
        }
        if (isDienation) {
          audio.addEventListener('timeupdate', () => {
            if (
              this.lmsMusicHtmlAudio === audio &&
              audio.currentTime >= DIENATION_WINNER_START_SEC
            ) {
              try {
                audio.currentTime = 0;
              } catch {
                // ignore
              }
            }
          });
        }
        audio.addEventListener('ended', () => {
          if (this.lmsMusicHtmlAudio === audio) {
            if (isNonLoopingLms) {
              this.lmsMusicHtmlAudio = null;
              this.currentLmsPairId = null;
            } else {
              audio.currentTime = 0;
              void audio.play().catch(() => {});
            }
          }
        });
        this.lmsMusicHtmlAudio = audio;
        this.currentLmsPairId = pairId;
        this.lmsMusicOffsetSec = safeReqOffset;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public stopDienationWinner() {
    if (this.dienationWinnerSource || this.dienationWinnerHtmlAudio) {
      this.emitCue({ kind: 'stopDienationWinner' });
    }
    if (this.dienationWinnerSource) {
      const src = this.dienationWinnerSource;
      this.dienationWinnerSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore if already stopped
      }
    }
    if (this.dienationWinnerGain) {
      const g = this.dienationWinnerGain;
      this.dienationWinnerGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.dienationWinnerHtmlAudio) {
      const audio = this.dienationWinnerHtmlAudio;
      this.dienationWinnerHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  public playDienationWinner() {
    this.stopDienationWinner();
    this.emitCue({ kind: 'dienationWinner' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(LMS_DIENATION_MUSIC_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.78));

    if (this.ctx && state.decodedBuffer && state.decodedBuffer.duration > DIENATION_WINNER_START_SEC) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.dienationWinnerSource === source) {
            this.dienationWinnerSource = null;
            this.dienationWinnerGain = null;
          }
        };
        this.dienationWinnerSource = source;
        this.dienationWinnerGain = gain;
        source.start(this.ctx.currentTime, DIENATION_WINNER_START_SEC);
        return;
      } catch {
        this.dienationWinnerSource = null;
        this.dienationWinnerGain = null;
        // Fall through to HTMLAudioElement
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(LMS_DIENATION_MUSIC_URL);
        audio.volume = effectiveGain;
        const seekWinner = () => {
          try {
            if (Number.isFinite(audio.duration) && audio.duration > DIENATION_WINNER_START_SEC) {
              audio.currentTime = DIENATION_WINNER_START_SEC;
            }
          } catch {
            // ignore seek before ready
          }
        };
        if (audio.readyState >= 1) {
          seekWinner();
        } else {
          audio.addEventListener('loadedmetadata', seekWinner, { once: true });
        }
        audio.addEventListener('ended', () => {
          if (this.dienationWinnerHtmlAudio === audio) {
            this.dienationWinnerHtmlAudio = null;
          }
        });
        this.dienationWinnerHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public isKothOvertimeMusicPlaying(): boolean {
    return Boolean(this.kothOvertimeMusicSource || this.kothOvertimeMusicHtmlAudio);
  }

  public syncReplayKothOvertimeMusic(
    active: boolean,
    startOffsetSec: number = 0,
    forceSeekOffset: boolean = false
  ) {
    this.isDispatchingReplayCue = true;
    try {
      if (!active || !this.enabled) {
        if (this.isKothOvertimeMusicPlaying()) {
          this.stopKothOvertimeMusic();
        }
        return;
      }
      if (!forceSeekOffset && this.isKothOvertimeMusicPlaying()) {
        return;
      }
      if (this.isKothOvertimeMusicPlaying()) {
        this.stopKothOvertimeMusic();
      }
      this.startKothOvertimeMusic(startOffsetSec);
    } finally {
      this.isDispatchingReplayCue = false;
    }
  }

  public stopKothOvertimeMusic() {
    if (this.kothOvertimeMusicSource || this.kothOvertimeMusicHtmlAudio) {
      this.emitCue({ kind: 'stopKothOvertimeMusic' });
    }
    if (this.kothOvertimeMusicSource) {
      const src = this.kothOvertimeMusicSource;
      this.kothOvertimeMusicSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore if already stopped
      }
    }
    if (this.kothOvertimeMusicGain) {
      const g = this.kothOvertimeMusicGain;
      this.kothOvertimeMusicGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.kothOvertimeMusicHtmlAudio) {
      const audio = this.kothOvertimeMusicHtmlAudio;
      this.kothOvertimeMusicHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  public startKothOvertimeMusic(startOffsetSec: number = 0) {
    this.emitCue({ kind: 'startKothOvertimeMusic' });
    if (!this.enabled) return;
    if (this.isKothOvertimeMusicPlaying()) return;
    this.initCtx();

    const state = this.getClipState(KOTH_OVERTIME_MUSIC_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.72));
    const safeReqOffset = Math.max(0, startOffsetSec);

    if (this.ctx && state.decodedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = state.decodedBuffer;
        source.loop = true;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.kothOvertimeMusicSource === source) {
            this.kothOvertimeMusicSource = null;
            this.kothOvertimeMusicGain = null;
          }
        };
        this.kothOvertimeMusicSource = source;
        this.kothOvertimeMusicGain = gain;
        const dur = state.decodedBuffer.duration;
        const startOffset = dur > 0 ? safeReqOffset % dur : 0;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        this.kothOvertimeMusicSource = null;
        this.kothOvertimeMusicGain = null;
        // Fall through to HTMLAudioElement
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(KOTH_OVERTIME_MUSIC_URL);
        audio.volume = effectiveGain;
        audio.loop = true;
        const applyOffset = () => {
          if (
            safeReqOffset > 0 &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
          ) {
            try {
              audio.currentTime = safeReqOffset % audio.duration;
            } catch {
              // ignore seek before ready
            }
          }
        };
        if (audio.readyState >= 1) {
          applyOffset();
        } else {
          audio.addEventListener('loadedmetadata', applyOffset, { once: true });
        }
        audio.addEventListener('ended', () => {
          if (this.kothOvertimeMusicHtmlAudio === audio) {
            audio.currentTime = 0;
            void audio.play().catch(() => {});
          }
        });
        this.kothOvertimeMusicHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public isKothMatchMusicPlaying(): boolean {
    return Boolean(this.kothMatchMusicSource || this.kothMatchMusicHtmlAudio);
  }

  public isKothMatchMusicPaused(): boolean {
    return this.kothMatchMusicPaused;
  }

  public getKothMatchMusicElapsedSec(): number {
    if (this.kothMatchMusicPaused) {
      return this.kothMatchMusicOffsetSec;
    }
    if (this.kothMatchMusicHtmlAudio) {
      return this.kothMatchMusicHtmlAudio.currentTime || this.kothMatchMusicOffsetSec;
    }
    if (this.kothMatchMusicSource && this.ctx) {
      return this.kothMatchMusicOffsetSec + Math.max(0, this.ctx.currentTime - this.kothMatchMusicStartCtxTime);
    }
    return 0;
  }

  private clearKothMatchAudioNodes() {
    if (this.kothMatchMusicSource) {
      const src = this.kothMatchMusicSource;
      this.kothMatchMusicSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore if already stopped
      }
    }
    if (this.kothMatchMusicGain) {
      const g = this.kothMatchMusicGain;
      this.kothMatchMusicGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.kothMatchMusicHtmlAudio) {
      const audio = this.kothMatchMusicHtmlAudio;
      this.kothMatchMusicHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  private startKothMatchAudioInternal(startOffsetSec: number = 0) {
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(KOTH_MATCH_MUSIC_URL);
    const effectiveGain = Math.max(0, Math.min(1, this.volume * 0.68));
    const safeReqOffset = Math.max(0, startOffsetSec);

    if (this.ctx && state.decodedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        const dur = state.decodedBuffer.duration;
        const canLoopAfterDrop = dur > KOTH_MATCH_DROP_OFFSET_SEC + 5;
        source.buffer = state.decodedBuffer;
        source.loop = true;
        if (canLoopAfterDrop) {
          source.loopStart = KOTH_MATCH_DROP_OFFSET_SEC;
          source.loopEnd = dur;
        }
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.kothMatchMusicSource === source) {
            this.kothMatchMusicSource = null;
            this.kothMatchMusicGain = null;
          }
        };
        let startOffset = safeReqOffset;
        if (dur > 0 && safeReqOffset >= dur) {
          if (canLoopAfterDrop) {
            const loopSpan = dur - KOTH_MATCH_DROP_OFFSET_SEC;
            startOffset = KOTH_MATCH_DROP_OFFSET_SEC + ((safeReqOffset - KOTH_MATCH_DROP_OFFSET_SEC) % loopSpan);
          } else {
            startOffset = safeReqOffset % dur;
          }
        }
        this.kothMatchMusicSource = source;
        this.kothMatchMusicGain = gain;
        this.kothMatchMusicStartCtxTime = this.ctx.currentTime;
        this.kothMatchMusicOffsetSec = startOffset;
        this.kothMatchMusicDurationSec = dur;
        this.kothMatchMusicPaused = false;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        this.kothMatchMusicSource = null;
        this.kothMatchMusicGain = null;
        // Fall through to HTMLAudioElement
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(KOTH_MATCH_MUSIC_URL);
        audio.volume = effectiveGain;
        audio.loop = false;
        const computeWrappedOffset = (rawDur: number) => {
          if (!Number.isFinite(rawDur) || rawDur <= 0) return safeReqOffset;
          if (safeReqOffset < rawDur) return safeReqOffset;
          if (rawDur > KOTH_MATCH_DROP_OFFSET_SEC + 5) {
            const loopSpan = rawDur - KOTH_MATCH_DROP_OFFSET_SEC;
            return KOTH_MATCH_DROP_OFFSET_SEC + ((safeReqOffset - KOTH_MATCH_DROP_OFFSET_SEC) % loopSpan);
          }
          return safeReqOffset % rawDur;
        };
        const applyOffset = () => {
          const target = computeWrappedOffset(audio.duration);
          if (target > 0) {
            try {
              audio.currentTime = target;
            } catch {
              // ignore seek before ready
            }
          }
        };
        if (audio.readyState >= 1) {
          applyOffset();
        } else {
          audio.addEventListener('loadedmetadata', applyOffset, { once: true });
        }
        audio.addEventListener('ended', () => {
          if (this.kothMatchMusicHtmlAudio === audio) {
            try {
              audio.currentTime =
                Number.isFinite(audio.duration) && audio.duration > KOTH_MATCH_DROP_OFFSET_SEC + 5
                  ? KOTH_MATCH_DROP_OFFSET_SEC
                  : 0;
            } catch {
              audio.currentTime = 0;
            }
            void audio.play().catch(() => {});
          }
        });
        this.kothMatchMusicHtmlAudio = audio;
        this.kothMatchMusicOffsetSec = safeReqOffset;
        this.kothMatchMusicPaused = false;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public startKothMatchMusic(startOffsetSec: number = 0, forceRestart: boolean = false) {
    this.emitCue({ kind: 'startKothMatchMusic', startOffsetSec });
    if (!this.enabled) return;
    if (this.isKothMatchMusicPlaying()) {
      if (!forceRestart) return;
      this.clearKothMatchAudioNodes();
    }
    this.kothMatchMusicPaused = false;
    this.startKothMatchAudioInternal(startOffsetSec);
  }

  public pauseKothMatchMusic() {
    if (!this.isKothMatchMusicPlaying() || this.kothMatchMusicPaused) return;
    if (this.kothMatchMusicHtmlAudio) {
      this.kothMatchMusicOffsetSec = this.kothMatchMusicHtmlAudio.currentTime || this.kothMatchMusicOffsetSec;
    } else if (this.kothMatchMusicSource && this.ctx) {
      const elapsed = Math.max(0, this.ctx.currentTime - this.kothMatchMusicStartCtxTime);
      let nextOffset = this.kothMatchMusicOffsetSec + elapsed;
      const dur = this.kothMatchMusicDurationSec;
      if (dur > 0 && nextOffset >= dur) {
        if (dur > KOTH_MATCH_DROP_OFFSET_SEC + 5) {
          const loopSpan = dur - KOTH_MATCH_DROP_OFFSET_SEC;
          nextOffset = KOTH_MATCH_DROP_OFFSET_SEC + ((nextOffset - KOTH_MATCH_DROP_OFFSET_SEC) % loopSpan);
        } else {
          nextOffset = nextOffset % dur;
        }
      }
      this.kothMatchMusicOffsetSec = nextOffset;
    }
    this.kothMatchMusicPaused = true;
    this.clearKothMatchAudioNodes();
  }

  public resumeKothMatchMusic() {
    if (!this.kothMatchMusicPaused || !this.enabled) return;
    this.kothMatchMusicPaused = false;
    this.startKothMatchAudioInternal(this.kothMatchMusicOffsetSec);
  }

  public stopKothMatchMusic() {
    if (this.isKothMatchMusicPlaying() || this.kothMatchMusicPaused) {
      this.emitCue({ kind: 'stopKothMatchMusic' });
    }
    this.kothMatchMusicPaused = false;
    this.kothMatchMusicOffsetSec = 0;
    this.kothMatchMusicDurationSec = 0;
    this.clearKothMatchAudioNodes();
  }

  public syncReplayKothMatchMusic(
    active: boolean,
    startOffsetSec: number = 0,
    forceSeekOffset: boolean = false
  ) {
    this.isDispatchingReplayCue = true;
    try {
      if (!active || !this.enabled) {
        if (this.isKothMatchMusicPlaying() || this.kothMatchMusicPaused) {
          this.stopKothMatchMusic();
        }
        return;
      }
      if (!forceSeekOffset && this.isKothMatchMusicPlaying()) {
        return;
      }
      if (this.isKothMatchMusicPlaying()) {
        this.clearKothMatchAudioNodes();
      }
      this.kothMatchMusicPaused = false;
      this.startKothMatchAudioInternal(startOffsetSec);
    } finally {
      this.isDispatchingReplayCue = false;
    }
  }

  private buildTrimmedCursorClickBuffer(buf: AudioBuffer) {
    if (!this.ctx || this.cursorClickTrimmedBuffer) return;
    try {
      let firstSample = buf.length;
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const ch = buf.getChannelData(c);
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.008) {
            if (i < firstSample) firstSample = i;
            break;
          }
        }
      }
      const startSample = firstSample < buf.length ? Math.max(0, firstSample - 64) : Math.floor(buf.sampleRate * 0.56);
      const trimmedLen = Math.max(1, buf.length - startSample);
      const trimmed = this.ctx.createBuffer(buf.numberOfChannels, trimmedLen, buf.sampleRate);
      for (let c = 0; c < buf.numberOfChannels; c++) {
        trimmed.copyToChannel(buf.getChannelData(c).subarray(startSample), c);
      }
      this.cursorClickTrimmedBuffer = trimmed;
    } catch {
      // ignore trim failure
    }
  }

  public playCursorClick() {
    this.emitCue({ kind: 'cursorClick' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(CURSOR_CLICK_AUDIO_URL);
    if (state.decodedBuffer && !this.cursorClickTrimmedBuffer) {
      this.buildTrimmedCursorClickBuffer(state.decodedBuffer);
    }
    const effectiveGain = Math.max(0, Math.min(1, this.volume));

    if (this.ctx && this.cursorClickTrimmedBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = this.cursorClickTrimmedBuffer;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(this.ctx.currentTime);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(CURSOR_CLICK_AUDIO_URL);
        audio.volume = effectiveGain;
        const seekToClick = () => {
          try {
            audio.currentTime = 0.56;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToClick();
        } else {
          audio.addEventListener('loadedmetadata', seekToClick, { once: true });
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playCursorWallSmack(intensity: number = 0.6) {
    this.emitCue({ kind: 'cursorWallSmack', intensity });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const scale = Math.max(0.5, Math.min(1.2, 0.75 + intensity * 0.45));
    try {
      const t = this.ctx.currentTime;
      // Heavy sub impact thud against arena wall
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(195 * scale, t);
      thud.frequency.exponentialRampToValueAtTime(36, t + 0.21);
      thudGain.gain.setValueAtTime(0.38 * this.volume * scale, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      thud.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      thud.start(t);
      thud.stop(t + 0.23);

      // Crisp kinetic smack transient
      const snap = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snap.type = 'square';
      snap.frequency.setValueAtTime(620, t);
      snap.frequency.exponentialRampToValueAtTime(95, t + 0.08);
      snapGain.gain.setValueAtTime(0.22 * this.volume * scale, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      snap.connect(snapGain);
      snapGain.connect(this.ctx.destination);
      snap.start(t);
      snap.stop(t + 0.095);
    } catch {
      // ignore
    }
  }

  public playBatSwing() {
    this.emitCue({ kind: 'batSwing' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // Crisp wooden bat air-whoosh sweep
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.14);

      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.16 * this.volume, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    } catch {
      // safe catch
    }
  }

  public playBatDeflect() {
    this.emitCue({ kind: 'batDeflect' });
    if (!this.enabled) return;
    this.initCtx();

    // Layer crisp baseball bat crack synth + metallic bat ping clip
    if (this.ctx) {
      try {
        const t = this.ctx.currentTime;

        //Sharp wooden bat *CRACK* transient
        const crackOsc = this.ctx.createOscillator();
        const crackGain = this.ctx.createGain();
        crackOsc.type = 'triangle';
        crackOsc.frequency.setValueAtTime(1150, t);
        crackOsc.frequency.exponentialRampToValueAtTime(185, t + 0.075);
        crackGain.gain.setValueAtTime(0.36 * this.volume, t);
        crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
        crackOsc.connect(crackGain);
        crackGain.connect(this.ctx.destination);
        crackOsc.start(t);
        crackOsc.stop(t + 0.09);

        // High-velocity home-run ring
        const pingOsc = this.ctx.createOscillator();
        const pingGain = this.ctx.createGain();
        pingOsc.type = 'sine';
        pingOsc.frequency.setValueAtTime(920, t);
        pingOsc.frequency.exponentialRampToValueAtTime(1480, t + 0.06);
        pingOsc.frequency.exponentialRampToValueAtTime(640, t + 0.22);
        pingGain.gain.setValueAtTime(0.18 * this.volume, t);
        pingGain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
        pingOsc.connect(pingGain);
        pingGain.connect(this.ctx.destination);
        pingOsc.start(t);
        pingOsc.stop(t + 0.24);
      } catch {
        // safe catch
      }
    }

    this.playClip(BATON_HIT_AUDIO_URL, 0.72);
    this.playBatterGrunt();
  }

  public playBatterGrunt(gainMultiplier = 1.35) {
    if (!this.enabled) return;
    const gruntUrl = BATTER_GRUNT_AUDIO_URLS[Math.random() < 0.5 ? 0 : 1];
    this.playClip(gruntUrl, gainMultiplier);
  }

  public playBaseballHit(gainMultiplier = 1.0) {
    if (!this.enabled) return;
    this.playClip(PIZZA_TOWER_TAUNT_AUDIO_URL, gainMultiplier);
  }

  public playBatterOblivionKO() {
    this.emitCue({ kind: 'batterOblivionKO' });
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(BATTER_HOME_RUN_AUDIO_URL);
    const effectiveGain = Math.max(0, this.volume);
    let playedWebAudio = false;

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        // Trim leading ~0.29s silence so "HOME RUN!" begins right on impact
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.012) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.015);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(this.ctx.currentTime, startOffset);
        playedWebAudio = true;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (!playedWebAudio && typeof window !== 'undefined') {
      try {
        const audio = new Audio(BATTER_HOME_RUN_AUDIO_URL);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        const seekStart = () => {
          try {
            audio.currentTime = 0.29;
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekStart();
        } else {
          audio.addEventListener('loadedmetadata', seekStart, { once: true });
        }
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }

    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;

      // Punchy sub-bass launch thud on impact without muddying the announcer
      const boomOsc = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boomOsc.type = 'sine';
      boomOsc.frequency.setValueAtTime(165, t);
      boomOsc.frequency.exponentialRampToValueAtTime(44, t + 0.16);
      boomGain.gain.setValueAtTime(0.24 * this.volume, t);
      boomGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      boomOsc.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boomOsc.start(t);
      boomOsc.stop(t + 0.19);

      // Light horizon star-twinkle chime aligned to the fanfare peak (*TING!*)
      const chimeStart = t + 1.06;
      const chime1 = this.ctx.createOscillator();
      const chime2 = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chime1.type = 'sine';
      chime2.type = 'triangle';
      chime1.frequency.setValueAtTime(2420, chimeStart);
      chime2.frequency.setValueAtTime(3630, chimeStart);
      chimeGain.gain.setValueAtTime(0.001, chimeStart);
      chimeGain.gain.linearRampToValueAtTime(0.13 * this.volume, chimeStart + 0.015);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, chimeStart + 0.38);
      chime1.connect(chimeGain);
      chime2.connect(chimeGain);
      chimeGain.connect(this.ctx.destination);
      chime1.start(chimeStart);
      chime2.start(chimeStart);
      chime1.stop(chimeStart + 0.4);
      chime2.stop(chimeStart + 0.4);
    } catch {
      // safe catch
    }
  }

  public playChaChing() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const masterGain = Math.max(0.08, Math.min(1, this.volume));

      // "Cha-" mechanical drawer snap + bright transient
      const chaOsc = ctx.createOscillator();
      const chaGain = ctx.createGain();
      chaOsc.type = 'triangle';
      chaOsc.frequency.setValueAtTime(1050, t);
      chaOsc.frequency.exponentialRampToValueAtTime(1760, t + 0.045);
      chaGain.gain.setValueAtTime(0.16 * masterGain, t);
      chaGain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      chaOsc.connect(chaGain);
      chaGain.connect(ctx.destination);
      chaOsc.start(t);
      chaOsc.stop(t + 0.07);

      // "-Ching!" crisp dual cash-register bell ring
      const bellPartials: Array<{ freq: number; gain: number; decay: number }> = [
        { freq: 2093.0, gain: 0.22, decay: 0.42 }, // C7
        { freq: 2637.02, gain: 0.18, decay: 0.48 }, // E7
        { freq: 3135.96, gain: 0.15, decay: 0.44 }, // G7
        { freq: 4186.01, gain: 0.1, decay: 0.34 }, // C8 sparkle
      ];
      bellPartials.forEach(({ freq, gain: partialGain, decay }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + 0.065);
        g.gain.setValueAtTime(0.001, t + 0.065);
        g.gain.linearRampToValueAtTime(partialGain * masterGain, t + 0.075);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.075 + decay);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t + 0.065);
        osc.stop(t + 0.085 + decay);
      });
    } catch {
      // AudioContext policy safe catch
    }
  }

  public stopFinnishShockwave() {
    if (this.finnishShockwaveSource) {
      const src = this.finnishShockwaveSource;
      this.finnishShockwaveSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.finnishShockwaveGain) {
      const g = this.finnishShockwaveGain;
      this.finnishShockwaveGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.finnishShockwaveHtmlAudio) {
      const audio = this.finnishShockwaveHtmlAudio;
      this.finnishShockwaveHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  public stopNorwegianShieldBash() {
    if (this.norwegianShieldBashSource) {
      const src = this.norwegianShieldBashSource;
      this.norwegianShieldBashSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.norwegianShieldBashGain) {
      const g = this.norwegianShieldBashGain;
      this.norwegianShieldBashGain = null;
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.norwegianShieldBashHtmlAudio) {
      const audio = this.norwegianShieldBashHtmlAudio;
      this.norwegianShieldBashHtmlAudio = null;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
    }
  }

  public playFinnishShockwave() {
    this.emitCue({ kind: 'finnishShockwave' });
    this.stopFinnishShockwave();
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(FINNISH_SHOCKWAVE_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1.5, this.volume * 1.45));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.012) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.01);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.finnishShockwaveSource === source) {
            this.finnishShockwaveSource = null;
            this.finnishShockwaveGain = null;
          }
        };
        this.finnishShockwaveSource = source;
        this.finnishShockwaveGain = gain;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    } else if (this.ctx && !state.loadingPromise) {
      void this.preloadClip(FINNISH_SHOCKWAVE_AUDIO_URL);
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(FINNISH_SHOCKWAVE_AUDIO_URL);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        const seekToAttack = () => {
          try {
            if (audio.duration > 0.5) {
              audio.currentTime = 0.32;
            }
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToAttack();
        } else {
          audio.addEventListener('loadedmetadata', seekToAttack, { once: true });
        }
        audio.addEventListener(
          'ended',
          () => {
            if (this.finnishShockwaveHtmlAudio === audio) {
              this.finnishShockwaveHtmlAudio = null;
            }
          },
          { once: true }
        );
        this.finnishShockwaveHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playShieldBashCharge() {
    this.emitCue({ kind: 'shieldBashCharge' });
    this.stopNorwegianShieldBash();
    if (!this.enabled) return;
    this.initCtx();

    const state = this.getClipState(NORWEGIAN_SHIELD_BASH_AUDIO_URL);
    const effectiveGain = Math.max(0, Math.min(1.5, this.volume * 1.45));

    if (this.ctx && state.decodedBuffer) {
      try {
        const buf = state.decodedBuffer;
        const ch = buf.getChannelData(0);
        let firstAudibleSample = 0;
        for (let i = 0; i < ch.length; i++) {
          if (Math.abs(ch[i]) > 0.012) {
            firstAudibleSample = i;
            break;
          }
        }
        const startOffset = Math.max(0, firstAudibleSample / buf.sampleRate - 0.01);

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buf;
        gain.gain.setValueAtTime(effectiveGain, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.norwegianShieldBashSource === source) {
            this.norwegianShieldBashSource = null;
            this.norwegianShieldBashGain = null;
          }
        };
        this.norwegianShieldBashSource = source;
        this.norwegianShieldBashGain = gain;
        source.start(this.ctx.currentTime, startOffset);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    } else if (this.ctx && !state.loadingPromise) {
      void this.preloadClip(NORWEGIAN_SHIELD_BASH_AUDIO_URL);
    }

    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio(NORWEGIAN_SHIELD_BASH_AUDIO_URL);
        audio.volume = Math.max(0, Math.min(1, effectiveGain));
        const seekToAttack = () => {
          try {
            if (audio.duration > 0.5) {
              audio.currentTime = 0.0;
            }
          } catch {
            // ignore seek error
          }
        };
        if (audio.readyState >= 1) {
          seekToAttack();
        } else {
          audio.addEventListener('loadedmetadata', seekToAttack, { once: true });
        }
        audio.addEventListener(
          'ended',
          () => {
            if (this.norwegianShieldBashHtmlAudio === audio) {
              this.norwegianShieldBashHtmlAudio = null;
            }
          },
          { once: true }
        );
        this.norwegianShieldBashHtmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // safe catch
      }
    }
  }

  public playShieldBashHit() {
    this.emitCue({ kind: 'shieldBashHit' });
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const master = Math.max(0.05, Math.min(1, this.volume));

      // Heavy oak-and-iron shield slam thud
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(210, t);
      thud.frequency.exponentialRampToValueAtTime(42, t + 0.21);
      thudGain.gain.setValueAtTime(0.42 * master, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(t);
      thud.stop(t + 0.24);

      // Metallic rim clang
      const clang = ctx.createOscillator();
      const clangGain = ctx.createGain();
      clang.type = 'square';
      clang.frequency.setValueAtTime(520, t);
      clang.frequency.exponentialRampToValueAtTime(195, t + 0.12);
      clangGain.gain.setValueAtTime(0.18 * master, t);
      clangGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      clang.connect(clangGain);
      clangGain.connect(ctx.destination);
      clang.start(t);
      clang.stop(t + 0.15);
    } catch {
      // safe catch
    }
  }
}

export const soundEngine = new SoundEngine();
