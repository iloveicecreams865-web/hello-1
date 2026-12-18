import React, { useEffect, useState } from 'react';
import {
  UserCheck,
  RotateCcw,
  Lock,
  Unlock,
  Settings,
  PanelLeft,
  PanelRight,
  PanelTop,
  PanelBottom,
  ImagePlus,
  Gauge,
} from 'lucide-react';
import { soundEngine } from '../services/audio';
import { ArenaPosition, ArenaSettings, SimulationQuality } from '../types/simulation';
import {
  SIMULATION_QUALITY_TIERS,
  getSimulationQualityPreset,
} from '../utils/simulationQuality';

interface GuideGuyTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetPotatoGuy?: () => void;
  isPotatoGuyUnlocked?: boolean;
  potatoJustUnlocked?: boolean;
  onPlayPotatoGuyNow?: () => void;
  settings?: ArenaSettings;
  onUpdateSettings?: (newSettings: Partial<ArenaSettings>) => void;
  onOpenBackgroundModal?: () => void;
}

interface TutorialStep {
  id: string;
  tabLabel: string;
  heading: string;
  guideLine: string;
  summary: string;
  hourlyRate?: string;
  sideNote?: string;
  items: Array<{
    title: string;
    detail: string;
    keycap?: string;
    isResetAction?: boolean;
  }>;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'modes',
    tabLabel: 'Slide 1',
    heading: 'Modes... or whatever',
    guideLine:
      "Hi. I'm Guide Guy. Management gave me 4 minutes to explain this, so please don't ask follow-up questions.",
    summary:
      'There are four buttons at the top. Click one and some stock photos will start fighting, probably.',
    items: [
      {
        title: '1 vs 1',
        detail: 'Two guys enter, bounce around, and throw stuff until one stops moving.',
      },
      {
        title: '3 vs 3',
        detail:
          'Like 1 vs 1, except when somebody loses, their coworker shows up late to take over.',
      },
      {
        title: 'Team Battle',
        detail: 'Put way too many people in the box and hope your framerate survives.',
      },
      {
        title: 'King of the Hill',
        detail:
          'Fight over a glowing purple circle in the middle of the arena until one team reaches 100% capture.',
      },
    ],
  },
  {
    id: 'physics',
    tabLabel: 'Slide 2',
    heading: 'The "Physics" Engine',
    guideLine:
      'They bounce like that old DVD logo you stared at in class. If the arena feels too big or too cramped, just grab the wall handles.',
    summary:
      'Things hit walls, change neon colors for some reason, and occasionally damage each other.',
    items: [
      {
        title: 'Diagonal Bouncing',
        detail:
          'Fighters slide diagonally forever. Turn on Wall Ricochets if you want projectiles bouncing too.',
      },
      {
        title: 'Drag Those Cyan Wall Handles',
        detail:
          'You can resize the arena mid-fight. Crush everyone into a tiny square if you feel weird today.',
      },
      {
        title: 'Speed & Retro TV Buttons',
        detail:
          'Make them go 3x faster, bounce off each other, or add blurry scanlines. Knock yourself out.',
      },
    ],
  },
  {
    id: 'controls',
    tabLabel: 'Slide 3',
    heading: 'Buttons You Can Press (Allegedly)',
    guideLine:
      'Press Space to pause, R to restart, or M to mute when the tasers and spoons get out of hand.',
    summary: "Here are some keys that supposedly do things. I didn't personally test all of them.",
    sideNote: '<-- actual working shortcuts',
    items: [
      {
        title: 'Pause / Unpause',
        detail: "Freezes the chaos whenever you need to pretend you're doing actual work.",
        keycap: 'Space',
      },
      {
        title: 'Restart the Match',
        detail: "Resets the fight immediately because you didn't like who was winning.",
        keycap: 'R',
      },
      {
        title: 'Mute Everything',
        detail: 'Turns off the noises. Very useful after 30 seconds of tasers and spoons.',
        keycap: 'M',
      },
      {
        title: 'The Creator Stuff',
        detail:
          'Move your mouse, drag fighters into walls, or press E to drop a giant Windows menu on them. Totally balanced.',
        keycap: 'Click + E',
      },
    ],
  },
  {
    id: 'showdowns',
    tabLabel: 'Slide 4',
    heading: 'Dramatic Endings & Replays',
    guideLine:
      'Wait, management pays me per slide?! Hold on, I am NOT stopping at 4 slides. Keep clicking Next if you want to fund my rent.',
    summary:
      "Sometimes dramatic stuff happens at the end of 3 vs 3. Or it doesn't. Depends who survived.",
    hourlyRate: '$12.00/hr',
    sideNote: '<-- actual tutorial ends here',
    items: [
      {
        title: 'Last Man Standing',
        detail:
          'Leave Toggle LMS on and certain rivals in 3 vs 3 get loud music, dialogue boxes, and suspiciously high HP.',
      },
      {
        title: 'Smashing Context Menus',
        detail:
          'Apparently Vengeful Thumb Up Guy can smash your Context Menu in LMS and break your E key. Good luck.',
      },
      {
        title: 'Replay Match',
        detail:
          'Lets you rewatch the whole mess again, in case blinking made you miss somebody hitting a wall.',
      },
      {
        title: 'Lock Potato Guy Again (Secret Reset)',
        detail:
          'Unlocked Potato Guy via Potato quality mode? Click below to lock him back up in the Misc roster.',
        isResetAction: true,
      },
    ],
  },
  {
    id: 'sandwiches',
    tabLabel: 'Slide 5',
    heading: 'My Ranked Sandwich Tier List (Mandatory)',
    guideLine:
      "HR pays me $4 extra per slide and never said what they have to be about. Anyway, here's my lunch philosophy.",
    summary:
      'Critical corporate geometry regarding cold cuts, structural bread integrity, and weird stuff in Office Fridge #2.',
    hourlyRate: '$18.50/hr',
    sideNote: '<-- still billing payroll btw',
    items: [
      {
        title: 'S-Tier: Gas Station Italian Sub at 1:47 AM',
        detail:
          'Contains 9 legally distinct deli meats and zero structural regrets. Tastes better when eaten over the kitchen sink.',
      },
      {
        title: 'B-Tier: Mystery Foil Brick in Fridge #2',
        detail:
          'Could be a 2019 breakfast burrito, could be an unplugged router. Do not microwave past 40 seconds.',
      },
      {
        title: 'F-Tier: Wet Crouton Soup',
        detail:
          'Somebody put dry croutons in a Ziploc bag with tap water and labeled it "Gazpacho." Security is reviewing the tapes.',
      },
      {
        title: 'Law of Diagonal Cuts (+15% Flavor)',
        detail:
          'Triangles simply taste sharper and more aerodynamic than squares. I will not be taking questions.',
        keycap: 'YUM',
      },
    ],
  },
  {
    id: 'pigeons',
    tabLabel: 'Slide 6',
    heading: '47 Pigeons Outside My Apartment Window',
    guideLine:
      'Yes I am still stretching this presentation for the overtime bonus. Now look at this urgent bird situation.',
    summary:
      'They hold a board meeting on my AC unit every Tuesday at 6:04 AM and I am no longer the landlord.',
    hourlyRate: '$24.75/hr',
    sideNote: '<-- hazard pay applied',
    items: [
      {
        title: 'The Boss Pigeon ("Greg")',
        detail:
          'Missing two toes, stares directly into my soul, and carries a shiny Snapple cap like a sheriff badge.',
      },
      {
        title: 'The Toaster Incident',
        detail:
          'Made unbroken eye contact with Greg for 11 minutes while making toast. I panicked, unplugged it, and apologized.',
      },
      {
        title: 'Sesame Bagel Peace Treaty (Failed)',
        detail:
          'Tried tossing half a bagel to calm them down; accidentally sparked a 40-bird turf war on my fire escape.',
      },
      {
        title: 'How This Relates to Stock Royale',
        detail:
          'It literally does not. I just needed a 4th bullet point so accounting approves my consulting invoice.',
      },
    ],
  },
  {
    id: 'bus_quotes',
    tabLabel: 'Slide 7',
    heading: 'Things I Confidently Misheard on the Bus',
    guideLine:
      'If you make it to Slide 7, payroll legally has to upgrade my title to Senior Keynote Thought Leader and give me a pretzel.',
    summary:
      'Unverified audio transcripts captured through one working earbud during my morning commute.',
    hourlyRate: '$36.00/hr',
    sideNote: '<-- do not tell HR',
    items: [
      {
        title: '"Do NOT let the lasagna drive on the highway"',
        detail:
          'Shouted by a guy in a hi-vis vest holding an empty goldfish bowl. Nobody on the bus challenged him.',
      },
      {
        title: '"My dentist legally owes me three raccoons"',
        detail:
          'Zero context given. Three strangers in row 4 nodded solemnly like they understood the exact maritime law.',
      },
      {
        title: '"He only communicates in Excel macros now"',
        detail:
          'Honestly understandable. My uncle turned into a conditional formatting rule back in 2016 and seems happier.',
      },
      {
        title: 'Important Brain Fact',
        detail:
          'Have you ever noticed the lowercase word "bed" literally looks like a tiny little bed? Go ahead, stare at it.',
        keycap: 'bed',
      },
    ],
  },
  {
    id: 'cryptid_protocol',
    tabLabel: 'Slide 8',
    heading: 'Emergency Duck & Hallway Chair Protocol',
    guideLine:
      'Every high-budget simulator manual needs a contingency plan for aggressive waterfowl and haunted furniture.',
    summary:
      'Standard operating procedures in case an extremely confident duck walks into your room mid-match.',
    hourlyRate: '$52.50/hr',
    sideNote: '<-- executive consultant tier',
    items: [
      {
        title: 'Phase 1: Check Duck Footwear',
        detail:
          'If the duck is wearing tiny sunglasses or Timbs, he owns the apartment now. Hand over the Wi-Fi password calmly.',
      },
      {
        title: 'Phase 2: Avoid the 3 AM Laundry Chair',
        detail:
          'At 2 PM it is two hoodies and a jacket. At 3:14 AM it is a Victorian gentleman named Arthur waiting to judge you.',
      },
      {
        title: 'Phase 3: Never Trust a Spoon Left Face-Up',
        detail:
          'Cereal Killer is not the only one with haunted cutlery. Wash your spoons immediately or they start charging rent.',
      },
      {
        title: 'Phase 4: Invoice Management Immediately',
        detail:
          'Submit 3 hours under "Cross-Functional Duck Mitigation." Accounting never reads past the hyphen.',
        keycap: '$$$',
      },
    ],
  },
  {
    id: 'paycheck_finale',
    tabLabel: 'Slide 9 (last?)',
    heading: 'Final Slide & Paycheck Justification',
    guideLine:
      'Okay THIS is the actual last slide (unless they offer me dental). Please tell management this deck changed your life.',
    summary:
      'Congrats on clicking Next Slide eight times! You just funded my groceries for two weeks.',
    hourlyRate: '$99.99/hr',
    sideNote: '<-- thanks for the raise lol',
    items: [
      {
        title: 'Actual Useful Game Info in This Deck',
        detail:
          'About 44%. The other 56% was pigeons, haunted laundry chairs, and cold cut structural engineering.',
      },
      {
        title: 'Will Any of Slides 5–9 Help You Win?',
        detail:
          'No. Unless your opponent loses focus thinking about how the word "bed" looks like a tiny bed.',
      },
      {
        title: 'My Professional Recommendation',
        detail:
          'Close this PowerPoint, press Start Simulation, and watch stock-photo businessmen throw milk jugs at each other.',
      },
      {
        title: 'Keep This Between Us',
        detail:
          'If HR asks, Slides 5 through 9 were "Advanced Psychological Arena Theory." Pleased doing business with you.',
        keycap: 'shh',
      },
    ],
  },
];

export const GuideGuyTutorialModal: React.FC<GuideGuyTutorialModalProps> = ({
  isOpen,
  onClose,
  onResetPotatoGuy,
  isPotatoGuyUnlocked = false,
  potatoJustUnlocked = false,
  onPlayPotatoGuyNow,
  settings,
  onUpdateSettings,
  onOpenBackgroundModal,
}) => {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'slides' | 'settings' | 'optimize'>('slides');
  const [guideImgFailed, setGuideImgFailed] = useState<boolean>(false);
  const [potatoResetDoneMsg, setPotatoResetDoneMsg] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
      setActiveTab('slides');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (activeTab === 'slides' && e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIndex((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1));
      } else if (activeTab === 'slides' && e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, activeTab]);

  if (!isOpen) return null;

  const isSettingsTab = activeTab === 'settings';
  const isOptimizeTab = activeTab === 'optimize';
  const activeQualityPreset = getSimulationQualityPreset(settings?.simulationQuality);
  const activeQualityIndex = Math.max(
    0,
    SIMULATION_QUALITY_TIERS.findIndex((t) => t.id === activeQualityPreset.id)
  );
  const currentStep = TUTORIAL_STEPS[stepIndex] || TUTORIAL_STEPS[0];
  const isFirst = activeTab === 'slides' && stepIndex === 0;
  const isLast = activeTab === 'slides' && stepIndex === TUTORIAL_STEPS.length - 1;

  const handleSelectQuality = (qualityId: SimulationQuality) => {
    soundEngine.playSlideClick();
    if (qualityId === 'potato') {
      setPotatoResetDoneMsg(false);
    }
    onUpdateSettings?.({ simulationQuality: qualityId });
  };

  const triggerResetPotatoGuy = () => {
    if (!onResetPotatoGuy) return;
    onResetPotatoGuy();
    soundEngine.playSlideClick();
    setPotatoResetDoneMsg(true);
    setTimeout(() => setPotatoResetDoneMsg(false), 4000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-guy-tutorial-title"
    >
      {/* Intentionally clunky, low-budget presentation window */}
      <div
        className="relative w-full max-w-4xl bg-[#d4d0c8] text-black border-2 border-t-white border-l-white border-r-neutral-700 border-b-neutral-700 shadow-[8px_8px_0px_rgba(0,0,0,0.65)] max-h-[92vh] flex flex-col"
        style={{ fontFamily: '"Comic Sans MS", "Trebuchet MS", Arial, sans-serif' }}
      >
        {/* Classic cheap blue gradient title bar */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-gradient-to-r from-[#0a246a] via-[#1d4d9b] to-[#6ca0dc] text-white shrink-0 select-none">
          <div className="flex items-center gap-2 min-w-0 text-xs font-bold">
            <span className="inline-block px-1 bg-yellow-300 text-black border border-black text-[10px] leading-tight">
              PPT
            </span>
            <span className="truncate">
              {isOptimizeTab
                ? 'tutorial_FINAL_v2_actual.ppt - Guide Guy (Optimize Quality)'
                : isSettingsTab
                ? 'tutorial_FINAL_v2_actual.ppt - Guide Guy (Arena Settings)'
                : `tutorial_FINAL_v2_actual.ppt - Guide Guy (slide ${stepIndex + 1} of ${TUTORIAL_STEPS.length} give or take)`}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="w-6 h-6 flex items-center justify-center bg-[#d4d0c8] text-black font-bold text-xs border-2 border-t-white border-l-white border-r-neutral-700 border-b-neutral-700 active:border-t-neutral-700 active:border-l-neutral-700 active:border-r-white active:border-b-white cursor-pointer shrink-0"
          >
            X
          </button>
        </div>

        {/* Awkward tab strip */}
        <div className="flex items-center gap-1 px-3 pt-2.5 pb-1.5 bg-[#c8c4bc] border-b-2 border-neutral-500 shrink-0 overflow-x-auto">
          {TUTORIAL_STEPS.map((step, idx) => {
            const active = activeTab === 'slides' && idx === stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  soundEngine.playSlideClick();
                  setActiveTab('slides');
                  setStepIndex(idx);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 border-2 ${
                  active
                    ? 'bg-[#f6f5ec] text-blue-900 border-t-white border-l-white border-r-neutral-700 border-b-[#f6f5ec] -mb-[8px] pb-2 underline'
                    : 'bg-[#bcb8b0] text-neutral-800 border-t-neutral-100 border-l-neutral-100 border-r-neutral-600 border-b-neutral-600 hover:bg-[#dad6ce]'
                }`}
              >
                {step.tabLabel}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              soundEngine.playSlideClick();
              setActiveTab('settings');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 border-2 ${
              isSettingsTab
                ? 'bg-[#f6f5ec] text-blue-900 border-t-white border-l-white border-r-neutral-700 border-b-[#f6f5ec] -mb-[8px] pb-2 underline'
                : 'bg-[#bcb8b0] text-neutral-800 border-t-neutral-100 border-l-neutral-100 border-r-neutral-600 border-b-neutral-600 hover:bg-[#dad6ce]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playSlideClick();
              setActiveTab('optimize');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 border-2 ${
              isOptimizeTab
                ? 'bg-[#f6f5ec] text-blue-900 border-t-white border-l-white border-r-neutral-700 border-b-[#f6f5ec] -mb-[8px] pb-2 underline'
                : 'bg-[#bcb8b0] text-neutral-800 border-t-neutral-100 border-l-neutral-100 border-r-neutral-600 border-b-neutral-600 hover:bg-[#dad6ce]'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>Optimize</span>
          </button>
          <span className="ml-auto text-[11px] text-neutral-700 italic hidden sm:inline">
            (please clap)
          </span>
        </div>

        {/* Main Slide Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 bg-[#f6f5ec]">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_245px] gap-4 items-stretch">
            {/* Left Side: Slightly scuffed PowerPoint bullet slide OR Settings panel */}
            <div className="border-2 border-neutral-400 bg-white p-4 shadow-[3px_3px_0px_#b5b2a8]">
              {isOptimizeTab ? (
                <>
                  <h2
                    id="guide-guy-tutorial-title"
                    className="text-xl sm:text-2xl font-bold text-[#003399] underline decoration-red-600 decoration-wavy [text-wrap:balance]"
                  >
                    Optimize Simulation Quality
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 italic">
                    Dial visual fidelity to match your hardware and prevent lag — from 4k Absolute Cinema down to Potato mode.
                  </p>

                  {/* Interactive 5-tier slider + quick preset grid */}
                  <div className="mt-4 p-3 border border-neutral-300 bg-[#faf9f2]">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-black mb-2">
                      <span>4k Absolute Cinema</span>
                      <span className="font-mono tabular-nums text-[#0a246a]">
                        Active: {activeQualityPreset.label}
                      </span>
                      <span>Potato</span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={SIMULATION_QUALITY_TIERS.length - 1}
                      step={1}
                      value={activeQualityIndex}
                      onChange={(e) => {
                        const idx = Number(e.target.value);
                        const chosen = SIMULATION_QUALITY_TIERS[idx];
                        if (chosen) handleSelectQuality(chosen.id);
                      }}
                      aria-label="Simulation quality level from 4k Absolute Cinema to Potato"
                      className="w-full accent-[#0a246a] cursor-pointer"
                    />

                    <div className="mt-3 space-y-1.5">
                      {SIMULATION_QUALITY_TIERS.map((tier, idx) => {
                        const isSelected = tier.id === activeQualityPreset.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectQuality(tier.id)}
                            className={`w-full text-left px-3 py-2 border-2 cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[#0a246a] text-white border-black shadow-sm'
                                : 'bg-white hover:bg-[#ece9df] text-black border-t-white border-l-white border-r-neutral-600 border-b-neutral-600'
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-sm font-bold">
                                {idx + 1}. {tier.label}
                              </span>
                              <span
                                className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                  isSelected ? 'text-yellow-200' : 'text-neutral-700'
                                }`}
                              >
                                {tier.resolutionLabel} · {tier.fpsLabel}
                              </span>
                            </div>
                            <p
                              className={`mt-0.5 text-xs leading-snug ${
                                isSelected ? 'text-blue-100' : 'text-neutral-700'
                              }`}
                            >
                              {tier.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Quality Metrics Breakdown */}
                  <div className="mt-3 p-2.5 border border-neutral-300 bg-[#faf9f2] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <div className="text-[11px] text-neutral-600 font-bold">Canvas Res</div>
                      <div className="font-mono font-bold tabular-nums text-black">
                        {activeQualityPreset.resolutionLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-neutral-600 font-bold">Glow &amp; Filters</div>
                      <div className="font-mono font-bold tabular-nums text-black">
                        {activeQualityPreset.effectsLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-neutral-600 font-bold">Particles</div>
                      <div className="font-mono font-bold tabular-nums text-black">
                        {activeQualityPreset.particlesLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-neutral-600 font-bold">Frame Pacing</div>
                      <div className="font-mono font-bold tabular-nums text-black">
                        {activeQualityPreset.fpsLabel}
                      </div>
                    </div>
                  </div>

                  {isPotatoGuyUnlocked && (
                    <div
                      className={`mt-3 p-3 border-2 border-black bg-[#fff7cc] shadow-[3px_3px_0px_#8c7412] flex items-center gap-3 ${
                        potatoJustUnlocked ? 'ring-2 ring-amber-500' : ''
                      }`}
                    >
                      <img
                        src="/assets/images/potato_guy_nobg.png"
                        alt="Potato Guy secret fighter portrait"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-14 h-20 object-contain shrink-0 select-none"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                          {potatoJustUnlocked ? 'NEW SECRET FIGHTER UNLOCKED!' : 'SECRET FIGHTER UNLOCKED'}
                        </div>
                        <div className="text-base font-black text-black leading-tight">
                          Potato Guy — Certified 14 FPS Yukon Gold
                        </div>
                        <p className="mt-0.5 text-xs text-neutral-800 leading-snug">
                          You actually hit Potato mode. He stays permanently unlocked in your fighter roster even if you turn graphics back up.
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {onPlayPotatoGuyNow && (
                            <button
                              type="button"
                              onClick={onPlayPotatoGuyNow}
                              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0a246a] hover:bg-[#10389b] text-white text-xs font-bold border border-black cursor-pointer shadow active:scale-95 transition-all"
                            >
                              Put Potato Guy in 1 vs 1
                            </button>
                          )}
                          {onResetPotatoGuy && (
                            <button
                              type="button"
                              onClick={triggerResetPotatoGuy}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold border border-black cursor-pointer shadow active:scale-95 transition-all"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reset &amp; Lock</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {!isPotatoGuyUnlocked && potatoResetDoneMsg && (
                    <p className="mt-2.5 px-2.5 py-1.5 bg-red-50 border border-red-400 text-[11px] font-bold text-red-700 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Potato Guy is locked again! Select Potato quality above to re-unlock him.</span>
                    </p>
                  )}
                </>
              ) : isSettingsTab ? (
                <>
                  <h2
                    id="guide-guy-tutorial-title"
                    className="text-xl sm:text-2xl font-bold text-[#003399] underline decoration-red-600 decoration-wavy [text-wrap:balance]"
                  >
                    Arena Layout &amp; Background Settings
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 italic">
                    Move where the arena sits on the screen or upload your own images to use behind the fighters.
                  </p>

                  <div className="mt-4 space-y-3.5">
                    {/* Quick jump to Optimize Quality */}
                    <div className="p-3 border border-neutral-300 bg-[#faf9f2] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-black">
                          * Simulation Quality &amp; Optimization
                        </div>
                        <p className="mt-0.5 text-xs text-neutral-800 leading-snug">
                          Current mode: <span className="font-bold">{activeQualityPreset.label}</span> ({activeQualityPreset.resolutionLabel} · {activeQualityPreset.fpsLabel})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playSlideClick();
                          setActiveTab('optimize');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 cursor-pointer bg-[#0a246a] hover:bg-[#1d4d9b] text-white border-black shadow-sm active:scale-95 transition-all shrink-0"
                      >
                        <Gauge className="w-3.5 h-3.5" />
                        <span>Open Optimize</span>
                      </button>
                    </div>

                    {/* Move Arena Position Controls */}
                    <div className="p-3 border border-neutral-300 bg-[#faf9f2]">
                      <div className="text-sm font-bold text-black">
                        * Move Arena Position
                      </div>
                      <p className="mt-0.5 text-xs text-neutral-800 leading-snug mb-2.5">
                        Choose where the fight box appears relative to the team rosters (or grab the &ldquo;Move Arena&rdquo; pill on the arena&rsquo;s top border to drag it freely).
                      </p>

                      {settings && onUpdateSettings && (
                        <div className="flex flex-wrap items-center gap-2">
                          {(
                            [
                              { pos: 'left', label: 'Left', Icon: PanelLeft },
                              { pos: 'right', label: 'Right', Icon: PanelRight },
                              { pos: 'top', label: 'Top', Icon: PanelTop },
                              { pos: 'bottom', label: 'Bottom', Icon: PanelBottom },
                            ] as Array<{
                              pos: ArenaPosition;
                              label: string;
                              Icon: React.ComponentType<{ className?: string }>;
                            }>
                          ).map(({ pos, label, Icon }) => {
                            const active = settings.arenaPosition === pos;
                            return (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => {
                                  soundEngine.playSlideClick();
                                  onUpdateSettings({ arenaPosition: pos });
                                }}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 cursor-pointer transition-all active:scale-95 ${
                                  active
                                    ? 'bg-[#0a246a] text-white border-black shadow-sm'
                                    : 'bg-[#d4d0c8] hover:bg-[#e2dfd7] text-black border-t-white border-l-white border-r-neutral-700 border-b-neutral-700'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Arena Background Image Upload & Picker */}
                    <div className="p-3 border border-neutral-300 bg-[#faf9f2]">
                      <div className="text-sm font-bold text-black">
                        * Arena Background Image
                      </div>
                      <p className="mt-0.5 text-xs text-neutral-800 leading-snug mb-2.5">
                        Upload one or more PNG/JPG/GIF/WebP images, choose Cover/Contain/Stretch fit, and switch backgrounds anytime.
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        {onOpenBackgroundModal && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playSlideClick();
                              onOpenBackgroundModal();
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold border-2 cursor-pointer bg-[#0a246a] hover:bg-[#1d4d9b] text-white border-black shadow-sm active:scale-95 transition-all"
                          >
                            <ImagePlus className="w-3.5 h-3.5" />
                            <span>
                              {settings?.customBackgroundUrl
                                ? 'Change Arena Background (Custom Active)'
                                : 'Upload / Pick Arena Background'}
                            </span>
                          </button>
                        )}

                        {settings?.customBackgroundUrl && onUpdateSettings && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playSlideClick();
                              onUpdateSettings({ customBackgroundUrl: null });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 cursor-pointer bg-[#d4d0c8] hover:bg-[#e2dfd7] text-black border-t-white border-l-white border-r-neutral-700 border-b-neutral-700"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset to Default Grid</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h2
                    id="guide-guy-tutorial-title"
                    className="text-xl sm:text-2xl font-bold text-[#003399] underline decoration-red-600 decoration-wavy [text-wrap:balance]"
                  >
                    {currentStep.heading}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 italic">
                    {currentStep.summary}
                  </p>

                  <ul className="mt-3.5 space-y-2.5">
                    {currentStep.items.map((item, idx) => (
                      <li
                        key={item.title}
                        className={`p-2.5 border border-neutral-300 bg-[#faf9f2] flex items-start justify-between gap-3 ${
                          idx % 2 === 1 ? 'rotate-[0.25deg]' : '-rotate-[0.2deg]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-black">
                            * {item.title}
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-800 leading-snug">
                            {item.detail}
                          </p>
                          {item.isResetAction && onResetPotatoGuy && (
                            <div className="mt-2 p-2 rounded bg-yellow-50 border border-amber-300">
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                                  Potato Guy Status:
                                </span>
                                {isPotatoGuyUnlocked ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-400">
                                    <Unlock className="w-3 h-3 text-emerald-600 shrink-0" />
                                    Unlocked in Misc
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-400">
                                    <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                                    Locked
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={triggerResetPotatoGuy}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded border border-black cursor-pointer shadow active:scale-95 transition-all"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>
                                    {isPotatoGuyUnlocked
                                      ? 'Reset & Lock Potato Guy'
                                      : 'Force Lock Potato Guy'}
                                  </span>
                                </button>
                                <span className="text-[11px] text-neutral-600 italic">
                                  Resets quality to Balanced if on Potato mode; re-select Potato mode to unlock.
                                </span>
                              </div>

                              {potatoResetDoneMsg && (
                                <p className="mt-1.5 text-[11px] font-bold text-red-700 animate-pulse flex items-center gap-1">
                                  <Lock className="w-3 h-3 shrink-0" />
                                  <span>Potato Guy is now locked! Switch quality to Potato mode to unlock him again.</span>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        {item.keycap && (
                          <kbd className="shrink-0 px-2 py-0.5 bg-yellow-200 border-2 border-black text-[11px] font-mono font-bold text-black whitespace-nowrap">
                            [{item.keycap}]
                          </kbd>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {/* Right Side: Guide Guy cutout + taped sticky note */}
            <div className="flex flex-col justify-between bg-[#e9e6d8] border-2 border-dashed border-neutral-500 pt-3 px-3 pb-0 overflow-hidden">
              <div className="bg-[#fef08a] border-2 border-black p-2.5 shadow-[3px_3px_0px_rgba(0,0,0,0.4)] -rotate-[1.1deg]">
                <div className="flex items-center justify-between text-[11px] font-bold text-red-700 mb-1">
                  <span>GUIDE GUY SAYS:</span>
                <span className="text-neutral-700 font-normal">
                  {isOptimizeTab
                    ? '$14.00/hr'
                    : isSettingsTab
                    ? '$12.50/hr'
                    : currentStep.hourlyRate || '$12.00/hr'}
                </span>
              </div>
              <p className="text-xs text-black leading-snug font-medium">
                &ldquo;
                {isOptimizeTab
                  ? activeQualityPreset.guideComment
                  : isSettingsTab
                  ? 'Management shoved the arena position and background buttons into my deck. Move the box or upload whatever image, I still get paid either way.'
                  : currentStep.guideLine}
                &rdquo;
              </p>
            </div>

            <div className="mt-1.5 text-[11px] font-bold text-red-700 -rotate-2 pl-1">
              {isOptimizeTab
                ? `<-- ${activeQualityPreset.shortLabel.toLowerCase()} mode active`
                : isSettingsTab
                ? '<-- configure box or whatever'
                : currentStep.sideNote || '<-- read the slide idk'}
            </div>

            <div className="relative mt-1 flex items-end justify-center min-h-[205px] sm:min-h-[225px]">
              {!guideImgFailed ? (
                <img
                  src="/assets/images/guide_guy_nobg.png"
                  alt="Guide Guy gesturing vaguely at the tutorial slide"
                  referrerPolicy="no-referrer"
                  onError={() => setGuideImgFailed(true)}
                  className="w-52 h-52 sm:w-56 sm:h-56 object-contain object-bottom -rotate-1 select-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center w-44 h-44 mb-4 border-2 border-dashed border-black bg-white text-black gap-1">
                  <UserCheck className="w-9 h-9 text-red-600" />
                  <span className="text-xs font-bold">Guide Guy (img broke)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Clunky bottom toolbar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#d4d0c8] border-t-2 border-white shrink-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-xs font-bold text-blue-800 underline hover:text-red-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            skip this (i already know everything)
          </button>

          {onResetPotatoGuy && (
            <button
              type="button"
              onClick={triggerResetPotatoGuy}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded border cursor-pointer transition-all shadow-sm active:scale-95 whitespace-nowrap shrink-0 ${
                isPotatoGuyUnlocked
                  ? 'text-red-800 bg-red-100 hover:bg-red-200 border-red-500'
                  : 'text-neutral-700 bg-neutral-200 hover:bg-neutral-300 border-neutral-400'
              }`}
              title="Lock Potato Guy and reset quality from Potato to Balanced"
            >
              <RotateCcw className="w-3 h-3 text-red-600 shrink-0" />
              <span>
                {isPotatoGuyUnlocked ? 'Reset / Lock Potato Guy' : 'Potato Guy: Locked'}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isSettingsTab || isOptimizeTab ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('slides')}
                className="px-4 py-2 bg-[#d4d0c8] hover:bg-[#e2dfd7] text-xs font-bold text-black border-2 border-t-white border-l-white border-r-neutral-700 border-b-neutral-700 active:border-t-neutral-700 active:border-l-neutral-700 active:border-r-white active:border-b-white cursor-pointer whitespace-nowrap shrink-0"
              >
                &lt;- Back to Slides
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-[#22c55e] hover:bg-[#4ade80] text-xs font-bold text-black border-2 border-t-white border-l-white border-r-neutral-800 border-b-neutral-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                Done
              </button>
            </>
          ) : (
              <>
                {!isFirst && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSlideClick();
                      setStepIndex((prev) => Math.max(0, prev - 1));
                    }}
                    className="px-4 py-2 bg-[#d4d0c8] hover:bg-[#e2dfd7] text-xs font-bold text-black border-2 border-t-white border-l-white border-r-neutral-700 border-b-neutral-700 active:border-t-neutral-700 active:border-l-neutral-700 active:border-r-white active:border-b-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    &lt;- Go Back
                  </button>
                )}

                {!isLast ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSlideClick();
                      setStepIndex((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1));
                    }}
                    className="px-4 py-2 bg-[#d4d0c8] hover:bg-[#e2dfd7] text-xs font-bold text-black border-2 border-t-white border-l-white border-r-neutral-700 border-b-neutral-700 active:border-t-neutral-700 active:border-l-neutral-700 active:border-r-white active:border-b-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Next Slide -&gt;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 bg-[#22c55e] hover:bg-[#4ade80] text-xs font-bold text-black border-2 border-t-white border-l-white border-r-neutral-800 border-b-neutral-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Start Simulation i guess
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
