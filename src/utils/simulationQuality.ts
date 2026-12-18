import { SimulationQuality } from '../types/simulation';

export interface SimulationQualityPreset {
  id: SimulationQuality;
  label: string;
  shortLabel: string;
  tagline: string;
  guideComment: string;
  resolutionLabel: string;
  effectsLabel: string;
  particlesLabel: string;
  fpsLabel: string;
  getRenderScale: () => number;
  shadowScale: number;
  outlineFilterMode: 'full' | 'lite' | 'none';
  particleLimit: number;
  particleSpawnScale: number;
  confettiScale: number;
  drawAmbientGrid: boolean;
  drawAmbientMotes: boolean;
  drawGhostTrails: boolean;
  targetRenderFps: number;
  pixelated: boolean;
}

export const SIMULATION_QUALITY_STORAGE_KEY = 'stock_royale_simulation_quality_v1';

export const SIMULATION_QUALITY_TIERS: SimulationQualityPreset[] = [
  {
    id: '4k_cinema',
    label: '4k Absolute Cinema',
    shortLabel: '4K Cinema',
    tagline: 'Supersampled HiDPI resolution, full neon glow, max sparks & afterimages',
    guideComment:
      'Your GPU fans are screaming and the electric bill just doubled, but look how crisp those stock cutouts are.',
    resolutionLabel: 'Up to 2.25x Res',
    effectsLabel: '120% Glow & Full Filters',
    particlesLabel: '450 Max Particles',
    fpsLabel: 'Uncapped FPS',
    getRenderScale: () => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1.5 : 1.5;
      return Math.min(2.25, Math.max(1.5, dpr * 1.25));
    },
    shadowScale: 1.2,
    outlineFilterMode: 'full',
    particleLimit: 450,
    particleSpawnScale: 1,
    confettiScale: 1.25,
    drawAmbientGrid: true,
    drawAmbientMotes: true,
    drawGhostTrails: true,
    targetRenderFps: 0,
    pixelated: false,
  },
  {
    id: 'high',
    label: 'High',
    shortLabel: 'High',
    tagline: 'Sharp native HiDPI scaling with full shadow glows and rich combat effects',
    guideComment:
      'Looks awesome on a decent machine. If Team Battle makes your laptop warm enough to fry eggs, drop down one notch.',
    resolutionLabel: 'Up to 1.5x Res',
    effectsLabel: '100% Glow & Full Filters',
    particlesLabel: '280 Max Particles',
    fpsLabel: 'Uncapped FPS',
    getRenderScale: () => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      return Math.min(1.5, Math.max(1, dpr));
    },
    shadowScale: 1.0,
    outlineFilterMode: 'full',
    particleLimit: 280,
    particleSpawnScale: 1,
    confettiScale: 1.0,
    drawAmbientGrid: true,
    drawAmbientMotes: true,
    drawGhostTrails: true,
    targetRenderFps: 0,
    pixelated: false,
  },
  {
    id: 'balanced',
    label: 'Balanced',
    shortLabel: 'Balanced',
    tagline: 'Clean 1x resolution with lightweight outlines and steady particle limits',
    guideComment:
      'The sensible default nobody thanks me for. Smooth framerate without turning your battery into a hand grenade.',
    resolutionLabel: '1.0x Native Res',
    effectsLabel: '65% Glow & Lite Filters',
    particlesLabel: '150 Max Particles',
    fpsLabel: '60 FPS VSync',
    getRenderScale: () => 1.0,
    shadowScale: 0.65,
    outlineFilterMode: 'lite',
    particleLimit: 150,
    particleSpawnScale: 0.75,
    confettiScale: 0.75,
    drawAmbientGrid: true,
    drawAmbientMotes: true,
    drawGhostTrails: true,
    targetRenderFps: 0,
    pixelated: false,
  },
  {
    id: 'performance',
    label: 'Performance',
    shortLabel: 'Performance',
    tagline: 'Turns off heavy shadow blurs & cutout filters with 0.75x canvas scaling',
    guideComment:
      'Strips off the expensive neon makeup so chaotic 10-man Team Battles stop running like a flipbook.',
    resolutionLabel: '0.75x Fast Res',
    effectsLabel: 'No Shadow Blur or Drop-Shadow',
    particlesLabel: '60 Max Particles',
    fpsLabel: 'Uncapped Fast Draw',
    getRenderScale: () => 0.75,
    shadowScale: 0,
    outlineFilterMode: 'none',
    particleLimit: 60,
    particleSpawnScale: 0.45,
    confettiScale: 0.35,
    drawAmbientGrid: true,
    drawAmbientMotes: false,
    drawGhostTrails: false,
    targetRenderFps: 0,
    pixelated: false,
  },
  {
    id: 'potato',
    label: 'Potato',
    shortLabel: 'Potato',
    tagline: 'Ultra-low 0.45x pixelated canvas, all blurs/FX off, 30 FPS render cap',
    guideComment:
      'Certified to run on a 2013 school Chromebook, a smart toaster, or an actual Yukon Gold potato. Looks crunchy, runs smooth.',
    resolutionLabel: '0.45x Pixel Res',
    effectsLabel: 'All Blurs, Filters & Grid Off',
    particlesLabel: '20 Max Particles',
    fpsLabel: '30 FPS Render Cap',
    getRenderScale: () => 0.45,
    shadowScale: 0,
    outlineFilterMode: 'none',
    particleLimit: 20,
    particleSpawnScale: 0.25,
    confettiScale: 0,
    drawAmbientGrid: false,
    drawAmbientMotes: false,
    drawGhostTrails: false,
    targetRenderFps: 30,
    pixelated: true,
  },
];

export const isValidSimulationQuality = (val: unknown): val is SimulationQuality =>
  val === '4k_cinema' ||
  val === 'high' ||
  val === 'balanced' ||
  val === 'performance' ||
  val === 'potato';

export const getSimulationQualityPreset = (
  quality?: SimulationQuality | null
): SimulationQualityPreset => {
  return (
    SIMULATION_QUALITY_TIERS.find((tier) => tier.id === quality) ||
    SIMULATION_QUALITY_TIERS[2] // Balanced fallback
  );
};
