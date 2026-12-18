import { Fighter, Particle, CombatEvent, ArenaSettings } from '../types/simulation';
import { soundEngine } from '../services/audio';

export const TECH_CEREAL_KILLER_DEFAULT_DMG_COLOR = '#FFB800';

export const isTechCerealKillerFighter = (f: Fighter): boolean =>
  f.id === 'tech_cereal_killer' ||
  f.id.startsWith('tech_cereal_killer_') ||
  f.projectileType === 'tech_buzzsaw_tentacles';

export type SimBoxWall = 'left' | 'right' | 'top' | 'bottom';

export type TentacleMode =
  | 'grab_wall'
  | 'slash_coil'
  | 'slash_strike'
  | 'milk_hold'
  | 'milk_slice'
  | 'flail';

export interface IronTentacleState {
  index: number; // 0: TL, 1: TR, 2: BL, 3: BR
  mode: TentacleMode;
  wall: SimBoxWall;
  anchorX: number;
  anchorY: number;
  tipX: number;
  tipY: number;
  startTipX: number;
  startTipY: number;
  reachProgress: number; // 0..1 when reaching out to a new wall spot
  reachDuration: number;
  stepTimer: number; // countdown until this tentacle repositions on the simulation box
  sawAngle: number;
  sawRpm: number; // rad/s
  elbowSign: number; // +1 or -1 for natural mechanical IK bend
  slashHitApplied: boolean;
}

export type TechCerealAttackPhase =
  | 'stalking'
  | 'cross_slash_windup'
  | 'cross_slash'
  | 'milk_saw_windup'
  | 'milk_saw_slice'
  | 'milk_saw_recover';

export interface TechSlashArcEffect {
  x: number;
  y: number;
  angle: number;
  sweepSign: number;
  radius: number;
  elapsed: number;
  duration: number;
}

export interface TechBreakfastProjectile {
  id: number;
  kind: 'milk_half_left' | 'milk_half_right' | 'froot_loop';
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  size: number;
  damage: number;
  spriteIdx: number;
  lifetime: number;
  maxLifetime: number;
  hitIds: Set<string>;
}

export interface TechMilkSplashEffect {
  x: number;
  y: number;
  angle: number;
  size: number;
  elapsed: number;
  duration: number;
  flipX: boolean;
}

export interface TechCerealKillerState {
  tentacles: IronTentacleState[];
  attackPhase: TechCerealAttackPhase;
  phaseElapsed: number;
  slashCooldown: number;
  milkCooldown: number;
  slashOrder: [number, number]; // indices of the 2 attacking tentacles (dynamically any pair of 0..3)
  milkOrder: [number, number]; // indices of the 2 tentacles holding/slicing the milk jug
  slashTargetId: string | null;
  slashAngle: number;
  slashHitsDone: number;
  milkTargetId: string | null;
  milkAimAngle: number;
  milkJugX: number;
  milkJugY: number;
  milkJugShakeX: number;
  milkJugShakeY: number;
  milkSliced: boolean;
  nextProjId: number;
  breakfastProjectiles: TechBreakfastProjectile[];
  milkSplashes: TechMilkSplashEffect[];
  facingLeft: boolean;
  lastFlipAt: number;
  backpackGlow: number;
  bodyLean: number;
  bodyOffX: number;
  bodyOffY: number;
  orbitSign: number;
  slashArcs: TechSlashArcEffect[];
}

export interface ApplyDamageFn {
  (
    attacker: Fighter | undefined,
    target: Fighter,
    dmg: number,
    knockX: number,
    knockY: number,
    impactX: number,
    impactY: number,
    labelText: string,
    textColor: string,
    isHeavyImpact: boolean,
    nonLethal?: boolean
  ): void;
}

const TOP_WALL_Y = 36;

function getSocketWorldPos(
  f: Fighter,
  index: number,
  facingLeft: boolean,
  bodyOffX: number,
  bodyOffY: number
): { x: number; y: number } {
  const cx = f.x + f.width / 2 + bodyOffX;
  const cy = f.y + f.height / 2 + bodyOffY;
  // Backpack sits slightly behind Cereal Killer's torso depending on facing direction
  const backShift = facingLeft ? 10 : -10;
  const sx = index % 2 === 0 ? -24 : 24;
  const sy = index < 2 ? -22 : 16;
  return {
    x: cx + backShift + sx,
    y: cy + sy,
  };
}

function clampToBoxWall(
  wall: SimBoxWall,
  targetX: number,
  targetY: number,
  arenaW: number,
  arenaH: number
): { x: number; y: number } {
  const padX = 18;
  const padTop = TOP_WALL_Y + 12;
  const padBot = arenaH - 18;
  if (wall === 'left') {
    return { x: 4, y: Math.max(padTop, Math.min(padBot, targetY)) };
  }
  if (wall === 'right') {
    return { x: arenaW - 4, y: Math.max(padTop, Math.min(padBot, targetY)) };
  }
  if (wall === 'top') {
    return { x: Math.max(padX, Math.min(arenaW - padX, targetX)), y: TOP_WALL_Y + 2 };
  }
  return { x: Math.max(padX, Math.min(arenaW - padX, targetX)), y: arenaH - 4 };
}

function pickWallAnchorForTentacle(
  index: number,
  cx: number,
  cy: number,
  leadDirX: number,
  leadDirY: number,
  arenaW: number,
  arenaH: number
): { wall: SimBoxWall; x: number; y: number } {
  const pullX = leadDirX;
  const pullY = leadDirY;
  const reachLead = 145;
  const aimX = cx + pullX * reachLead;
  const aimY = cy + pullY * reachLead;

  // Each tentacle favors its natural corner/edges of the simulation box so all 4 spread out cleanly
  const candidateWalls: [SimBoxWall, SimBoxWall] =
    index === 0
      ? ['left', 'top']
      : index === 1
      ? ['right', 'top']
      : index === 2
      ? ['left', 'bottom']
      : ['right', 'bottom'];

  // Bias toward whichever wall is in the pull/lead direction or closer to the corner
  const scoreWall = (w: SimBoxWall): number => {
    const pt = clampToBoxWall(w, aimX, aimY, arenaW, arenaH);
    const dist = Math.hypot(pt.x - cx, pt.y - cy);
    let dirAlign = 0;
    if (w === 'left') dirAlign = -pullX;
    if (w === 'right') dirAlign = pullX;
    if (w === 'top') dirAlign = -pullY;
    if (w === 'bottom') dirAlign = pullY;
    return dist * 0.65 - dirAlign * 140;
  };

  const w0 = candidateWalls[0];
  const w1 = candidateWalls[1];
  const chosenWall = scoreWall(w0) <= scoreWall(w1) ? w0 : w1;

  // Add slight per-tentacle spread along the wall so tentacles never overlap on the exact same pixel
  const spread = (index < 2 ? -1 : 1) * 34 + (index % 2 === 0 ? -18 : 18);
  const rawPt = clampToBoxWall(
    chosenWall,
    aimX + (chosenWall === 'top' || chosenWall === 'bottom' ? spread : 0),
    aimY + (chosenWall === 'left' || chosenWall === 'right' ? spread : 0),
    arenaW,
    arenaH
  );
  return { wall: chosenWall, x: rawPt.x, y: rawPt.y };
}

export function createTechCerealKillerState(
  f: Fighter,
  arenaW: number,
  arenaH: number
): TechCerealKillerState {
  const cx = f.x + f.width / 2;
  const cy = f.y + f.height / 2;
  const facingLeft = cx > arenaW * 0.5;
  const tentacles: IronTentacleState[] = [0, 1, 2, 3].map((idx) => {
    const pick = pickWallAnchorForTentacle(idx, cx, cy, facingLeft ? -1 : 1, 0, arenaW, arenaH);
    return {
      index: idx,
      mode: 'grab_wall',
      wall: pick.wall,
      anchorX: pick.x,
      anchorY: pick.y,
      tipX: pick.x,
      tipY: pick.y,
      startTipX: pick.x,
      startTipY: pick.y,
      reachProgress: 1,
      reachDuration: 0.16,
      stepTimer: 0.15 + idx * 0.14,
      sawAngle: idx * 1.1,
      sawRpm: 11,
      elbowSign: idx % 2 === 0 ? -1 : 1,
      slashHitApplied: false,
    };
  });

  return {
    tentacles,
    attackPhase: 'stalking',
    phaseElapsed: 0,
    slashCooldown: 0.75,
    milkCooldown: 2.35,
    slashOrder: [0, 1],
    milkOrder: [0, 1],
    slashTargetId: null,
    slashAngle: facingLeft ? Math.PI : 0,
    slashHitsDone: 0,
    milkTargetId: null,
    milkAimAngle: facingLeft ? Math.PI : 0,
    milkJugX: cx + (facingLeft ? -44 : 44),
    milkJugY: cy - 6,
    milkJugShakeX: 0,
    milkJugShakeY: 0,
    milkSliced: false,
    nextProjId: 1,
    breakfastProjectiles: [],
    milkSplashes: [],
    facingLeft,
    lastFlipAt: 0,
    backpackGlow: 0.25,
    bodyLean: 0,
    bodyOffX: 0,
    bodyOffY: 0,
    orbitSign: Math.random() < 0.5 ? 1 : -1,
    slashArcs: [],
  };
}

const ALL_TENTACLE_PAIRS: Array<[number, number]> = [
  [0, 1], // Top pair
  [2, 3], // Bottom pair
  [0, 2], // Left pair
  [1, 3], // Right pair
  [0, 3], // TL + BR diagonal pair
  [1, 2], // TR + BL diagonal pair
];

function wrapAngleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Selects the most natural pair of tentacles `[leftFlankId, rightFlankId]`
 * for attacking toward `(targetX, targetY)`, freeing any two tentacles while
 * the remaining two anchor Tech Cereal Killer to the simulation box.
 */
function pickFlexibleTentaclePair(
  f: Fighter,
  st: TechCerealKillerState,
  targetX: number,
  targetY: number,
  lastPair: [number, number]
): [number, number] {
  const cx = f.x + f.width / 2 + st.bodyOffX;
  const cy = f.y + f.height / 2 + st.bodyOffY;
  const aimAngle = Math.atan2(targetY - cy, targetX - cx);
  const aimX = Math.cos(aimAngle);
  const aimY = Math.sin(aimAngle);

  let bestPair: [number, number] = [0, 1];
  let bestScore = -Infinity;

  for (const pair of ALL_TENTACLE_PAIRS) {
    const [i0, i1] = pair;
    let score = 0;

    for (const idx of pair) {
      const sock = getSocketWorldPos(f, idx, st.facingLeft, st.bodyOffX, st.bodyOffY);
      const sdx = sock.x - cx;
      const sdy = sock.y - cy;
      const sLen = Math.max(1, Math.hypot(sdx, sdy));
      // Directional alignment from backpack socket toward target
      score += ((sdx / sLen) * aimX + (sdy / sLen) * aimY) * 1.45;

      // Slight responsiveness bonus if this tentacle is closer to target or mid-step
      const t = st.tentacles[idx];
      const tipDist = Math.hypot(targetX - t.tipX, targetY - t.tipY);
      score += Math.max(0, 1 - tipDist / 650) * 0.35;
      if (t.reachProgress < 1) score += 0.25;
    }

    // Penalize repeating the exact same pair twice in a row unless clearly optimal
    const isSameAsLast =
      (pair[0] === lastPair[0] && pair[1] === lastPair[1]) ||
      (pair[0] === lastPair[1] && pair[1] === lastPair[0]);
    if (isSameAsLast) {
      score -= 0.48;
    }

    // Tiny stochastic tie-breaker so diagonal vs straight pairs feel organic
    score += Math.random() * 0.14;

    if (score > bestScore) {
      bestScore = score;
      bestPair = [i0, i1];
    }
  }

  // Order [a, b] so a sits on the -sweep side and b sits on the +sweep side of aimAngle
  const [a, b] = bestPair;
  const sockA = getSocketWorldPos(f, a, st.facingLeft, st.bodyOffX, st.bodyOffY);
  const sockB = getSocketWorldPos(f, b, st.facingLeft, st.bodyOffX, st.bodyOffY);
  const angA = wrapAngleDiff(Math.atan2(sockA.y - cy, sockA.x - cx), aimAngle);
  const angB = wrapAngleDiff(Math.atan2(sockB.y - cy, sockB.x - cx), aimAngle);

  return angA <= angB ? [a, b] : [b, a];
}

function spawnSteelSparks(
  particles: Particle[],
  x: number,
  y: number,
  count: number,
  dirX = 0,
  dirY = 0,
  speedScale = 1
) {
  for (let i = 0; i < count; i++) {
    const ang = Math.atan2(dirY, dirX) + (Math.random() - 0.5) * (dirX === 0 && dirY === 0 ? Math.PI * 2 : 1.7);
    const spd = (2.2 + Math.random() * 4.2) * speedScale;
    particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      color: i % 3 === 0 ? '#FFB800' : i % 2 === 0 ? '#f8fafc' : '#94a3b8',
      alpha: 0.95,
      size: 2.2 + Math.random() * 2.5,
      lifetime: 0.22 + Math.random() * 0.14,
      maxLifetime: 0.36,
      type: 'spark',
    });
  }
}

function spawnMilkDroplets(
  particles: Particle[],
  x: number,
  y: number,
  count: number,
  dirX = 0,
  dirY = 0,
  speedScale = 1
) {
  for (let i = 0; i < count; i++) {
    const baseAng = dirX === 0 && dirY === 0 ? Math.random() * Math.PI * 2 : Math.atan2(dirY, dirX);
    const ang = baseAng + (Math.random() - 0.5) * (dirX === 0 && dirY === 0 ? Math.PI * 2 : 1.65);
    const spd = (1.9 + Math.random() * 4.1) * speedScale;
    particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      color: i % 4 === 0 ? '#e0f2fe' : '#ffffff',
      alpha: 0.95,
      size: 2.4 + Math.random() * 3.1,
      lifetime: 0.26 + Math.random() * 0.18,
      maxLifetime: 0.44,
      type: 'spark',
    });
  }
}

export function updateTechCerealKiller(params: {
  f: Fighter;
  dt: number;
  arenaW: number;
  arenaH: number;
  aliveFighters: Fighter[];
  nearestOpp: Fighter | null;
  nearestOppDist: number;
  settings: ArenaSettings;
  stateMap: Map<string, TechCerealKillerState>;
  particles: Particle[];
  applyFighterDamage: ApplyDamageFn;
  onCombatEvent: (e: CombatEvent) => void;
  isExternallyControlled: boolean; // grabbed/thrown by Creator, abducted, frozen, or snared
  isSnared: boolean;
  isFrozen: boolean;
  isMatchLocked: boolean;
  nowMs: number;
}): { skipStandardMovement: boolean } {
  const {
    f,
    dt,
    arenaW,
    arenaH,
    aliveFighters,
    nearestOpp,
    nearestOppDist,
    settings,
    stateMap,
    particles,
    applyFighterDamage,
    onCombatEvent,
    isExternallyControlled,
    isSnared,
    isFrozen,
    isMatchLocked,
    nowMs,
  } = params;

  let st = stateMap.get(f.id);
  if (!st) {
    st = createTechCerealKillerState(f, arenaW, arenaH);
    stateMap.set(f.id, st);
  }

  // Update visual slash arcs & milk splashes
  for (let i = st.slashArcs.length - 1; i >= 0; i--) {
    st.slashArcs[i].elapsed += dt;
    if (st.slashArcs[i].elapsed >= st.slashArcs[i].duration) {
      st.slashArcs.splice(i, 1);
    }
  }
  for (let i = st.milkSplashes.length - 1; i >= 0; i--) {
    st.milkSplashes[i].elapsed += dt;
    if (st.milkSplashes[i].elapsed >= st.milkSplashes[i].duration) {
      st.milkSplashes.splice(i, 1);
    }
  }

  const cx = f.x + f.width / 2;
  const cy = f.y + f.height / 2;

  // Always spin buzz saws even during cutscenes/pauses at idle speed
  if (isMatchLocked || isFrozen) {
    st.tentacles.forEach((t) => {
      t.sawAngle += dt * 7;
      // Keep anchored tips clamped cleanly on walls
      const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
      t.anchorX = clamped.x;
      t.anchorY = clamped.y;
      t.tipX = clamped.x;
      t.tipY = clamped.y;
    });
    return { skipStandardMovement: false };
  }

  // Update active saw-split milk gallon halves & Froot-Loop shrapnel in flight
  for (let i = st.breakfastProjectiles.length - 1; i >= 0; i--) {
    const bp = st.breakfastProjectiles[i];
    bp.lifetime += dt;
    bp.x += bp.vx * dt * 60;
    bp.y += bp.vy * dt * 60;
    bp.rot += bp.rotSpeed * dt;

    if (bp.kind !== 'froot_loop' && Math.random() < 0.45) {
      spawnMilkDroplets(particles, bp.x, bp.y, 1, -bp.vx, -bp.vy, 0.45);
    }

    let hitEnemy = false;
    for (let j = 0; j < aliveFighters.length; j++) {
      const opp = aliveFighters[j];
      if (opp.id === f.id || !opp.isAlive || opp.isTagReserve) continue;
      if (f.team && opp.team === f.team) continue;
      if (bp.hitIds.has(opp.id)) continue;

      const ox = opp.x + opp.width / 2;
      const oy = opp.y + opp.height / 2;
      const hitDist = Math.max(opp.width, opp.height) * 0.4 + bp.size * 0.42;
      if (Math.hypot(ox - bp.x, oy - bp.y) <= hitDist) {
        bp.hitIds.add(opp.id);
        hitEnemy = true;
        const speedMag = Math.max(0.01, Math.hypot(bp.vx, bp.vy));
        const knockMult = bp.kind === 'froot_loop' ? 2.1 : 5.2;
        const isHeavy = bp.kind !== 'froot_loop';
        applyFighterDamage(
          f,
          opp,
          bp.damage,
          (bp.vx / speedMag) * knockMult,
          (bp.vy / speedMag) * knockMult,
          bp.x,
          bp.y,
          `-${bp.damage}`,
          TECH_CEREAL_KILLER_DEFAULT_DMG_COLOR,
          isHeavy
        );
        soundEngine.playHit();
        if (bp.kind !== 'froot_loop') {
          st.milkSplashes.push({
            x: bp.x,
            y: bp.y,
            angle: (Math.random() - 0.5) * 0.4,
            size: 62,
            elapsed: 0,
            duration: 0.38,
            flipX: Math.random() < 0.5,
          });
        }
        break;
      }
    }

    const hitWall =
      bp.x < 8 ||
      bp.x > arenaW - 8 ||
      bp.y < TOP_WALL_Y + 6 ||
      bp.y > arenaH - 8;

    if (hitEnemy || hitWall || bp.lifetime >= bp.maxLifetime) {
      if (!hitEnemy && hitWall) {
        spawnMilkDroplets(particles, bp.x, bp.y, bp.kind === 'froot_loop' ? 4 : 10, -bp.vx, -bp.vy, 0.85);
        if (bp.kind !== 'froot_loop') {
          st.milkSplashes.push({
            x: Math.max(24, Math.min(arenaW - 24, bp.x)),
            y: Math.max(TOP_WALL_Y + 26, Math.min(arenaH - 12, bp.y)),
            angle: 0,
            size: 56,
            elapsed: 0,
            duration: 0.36,
            flipX: Math.random() < 0.5,
          });
        }
      }
      st.breakfastProjectiles.splice(i, 1);
    }
  }

  // If grabbed/thrown by The Creator or abducted by Astronaut, flail tentacles cleanly
  if (isExternallyControlled) {
    st.attackPhase = 'stalking';
    st.phaseElapsed = 0;
    st.bodyLean = 0;
    st.bodyOffX = 0;
    st.bodyOffY = 0;
    st.tentacles.forEach((t, idx) => {
      t.mode = 'flail';
      t.sawAngle += dt * 15;
      const flailAngle = nowMs * 0.008 + idx * (Math.PI * 0.5);
      const sock = getSocketWorldPos(f, idx, st!.facingLeft, 0, 0);
      t.tipX = sock.x + Math.cos(flailAngle) * 72;
      t.tipY = sock.y + Math.sin(flailAngle) * 72;
      t.anchorX = t.tipX;
      t.anchorY = t.tipY;
    });
    return { skipStandardMovement: false };
  }

  // Update facing direction toward nearest opponent with spatial deadzone & flip cooldown
  if (nearestOpp) {
    const targetDx = nearestOpp.x + nearestOpp.width / 2 - cx;
    const desiredLeft =
      targetDx < -46 ? true : targetDx > 46 ? false : st.facingLeft;
    if (desiredLeft !== st.facingLeft && nowMs - st.lastFlipAt >= 280) {
      st.facingLeft = desiredLeft;
      st.lastFlipAt = nowMs;
    }
  }

  // Cooldowns
  st.slashCooldown = Math.max(0, st.slashCooldown - dt);
  st.milkCooldown = Math.max(0, st.milkCooldown - dt);

  // Determine desired movement target (nearest opponent, or KOTH hill center if far from hill)
  let moveTargetX = nearestOpp ? nearestOpp.x + nearestOpp.width / 2 : arenaW * 0.5;
  let moveTargetY = nearestOpp ? nearestOpp.y + nearestOpp.height / 2 : arenaH * 0.5;
  if (settings.matchMode === 'king_of_the_hill' && (!nearestOpp || nearestOppDist > 210)) {
    const hillX = arenaW * 0.5;
    const hillY = arenaH * 0.52;
    const distHill = Math.hypot(hillX - cx, hillY - cy);
    if (distHill > 95) {
      moveTargetX = hillX;
      moveTargetY = hillY;
    }
  }

  const toTargetDx = moveTargetX - cx;
  const toTargetDy = moveTargetY - cy;
  const toTargetDist = Math.max(1, Math.hypot(toTargetDx, toTargetDy));
  const dirX = toTargetDx / toTargetDist;
  const dirY = toTargetDy / toTargetDist;

  // Trigger attacks from stalking
  if (st.attackPhase === 'stalking' && nearestOpp && nearestOpp.isAlive) {
    const oppCx = nearestOpp.x + nearestOpp.width / 2;
    const oppCy = nearestOpp.y + nearestOpp.height / 2;
    if (st.slashCooldown <= 0 && nearestOppDist <= 225) {
      // Initiate Move 1: Flexible Twin-Spoon Cross Slash with ANY pair of tentacles!
      st.attackPhase = 'cross_slash_windup';
      st.phaseElapsed = 0;
      st.slashTargetId = nearestOpp.id;
      st.slashAngle = Math.atan2(oppCy - cy, oppCx - cx);
      st.slashHitsDone = 0;
      // Pick whichever 2 tentacles best align toward the target; the other 2 keep gripping the box!
      st.slashOrder = pickFlexibleTentaclePair(f, st, oppCx, oppCy, st.slashOrder);
      st.slashOrder.forEach((tid) => {
        const t = st!.tentacles[tid];
        t.mode = 'slash_coil';
        t.slashHitApplied = false;
      });
    } else if (st.milkCooldown <= 0 && nearestOppDist > 155) {
      // Initiate Move 2: "Breakfast Prep" — Saw-Split Milk Gallon & Cereal Shrapnel!
      st.attackPhase = 'milk_saw_windup';
      st.phaseElapsed = 0;
      st.milkTargetId = nearestOpp.id;
      st.milkAimAngle = Math.atan2(oppCy - cy, oppCx - cx);
      st.facingLeft = oppCx < cx;
      st.milkSliced = false;
      st.milkJugX = cx + Math.cos(st.milkAimAngle) * 58;
      st.milkJugY = cy + Math.sin(st.milkAimAngle) * 44 - 6;
      st.milkJugShakeX = 0;
      st.milkJugShakeY = 0;
      st.milkOrder = pickFlexibleTentaclePair(f, st, oppCx, oppCy, st.milkOrder);
      st.milkOrder.forEach((tid) => {
        st!.tentacles[tid].mode = 'milk_hold';
      });
    }
  }

  const snareSlow = isSnared ? 0.42 : 1;

  // Phase State Machine
  if (st.attackPhase === 'stalking') {
    st.backpackGlow += (0.28 - st.backpackGlow) * Math.min(1, dt * 6);
    st.bodyLean += (dirX * 0.06 - st.bodyLean) * Math.min(1, dt * 8);
    st.bodyOffX *= Math.pow(0.8, dt * 60);
    st.bodyOffY = Math.sin(nowMs * 0.006) * 2.0;

    // Count how many tentacles are firmly latched to the simulation box before stepping
    let remainingLatched = st.tentacles.filter((x) => x.reachProgress >= 1).length;
    let latchedCount = 0;
    let pullSumX = 0;
    let pullSumY = 0;

    st.tentacles.forEach((t) => {
      t.mode = 'grab_wall';
      t.sawRpm = 11;
      t.sawAngle += dt * t.sawRpm;

      if (t.reachProgress < 1) {
        t.reachProgress = Math.min(1, t.reachProgress + dt / Math.max(0.05, t.reachDuration));
        const ease = 1 - Math.pow(1 - t.reachProgress, 2.4);
        t.tipX = t.startTipX + (t.anchorX - t.startTipX) * ease;
        t.tipY = t.startTipY + (t.anchorY - t.startTipY) * ease;
        if (t.reachProgress >= 1) {
          // Metallic sparks where the iron saw/claw bites into the simulation box wall
          spawnSteelSparks(particles, t.anchorX, t.anchorY, 3, cx - t.anchorX, cy - t.anchorY, 0.75);
        }
      } else {
        const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
        t.anchorX = clamped.x;
        t.anchorY = clamped.y;
        t.tipX = clamped.x;
        t.tipY = clamped.y;
        latchedCount += 1;

        const ax = t.anchorX - cx;
        const ay = t.anchorY - cy;
        const aLen = Math.max(1, Math.hypot(ax, ay));
        pullSumX += ax / aLen;
        pullSumY += ay / aLen;
      }

      // Flexible stepping along the simulation box walls (keep at least 1-2 tentacles latched while others stride)
      t.stepTimer -= dt;
      const stretchDist = Math.hypot(t.anchorX - cx, t.anchorY - cy);
      const behindScore = (t.anchorX - cx) * dirX + (t.anchorY - cy) * dirY;
      const needsReposition =
        t.reachProgress >= 1 &&
        t.stepTimer <= 0 &&
        (behindScore < -22 || stretchDist > 300 || t.stepTimer <= -0.1);

      if (needsReposition && remainingLatched >= 2) {
        const nextAnchor = pickWallAnchorForTentacle(
          t.index,
          cx,
          cy,
          dirX,
          dirY,
          arenaW,
          arenaH
        );
        t.wall = nextAnchor.wall;
        t.startTipX = t.tipX;
        t.startTipY = t.tipY;
        t.anchorX = nextAnchor.x;
        t.anchorY = nextAnchor.y;
        t.reachProgress = 0;
        t.reachDuration = 0.105;
        t.stepTimer = 0.18 + Math.random() * 0.18;
        remainingLatched -= 1;
      }
    });

    // Agile tentacle-pull locomotion with combat spacing so Tech Cereal Killer never pins opponents to walls!
    const arenaCenterX = arenaW * 0.5;
    const arenaCenterY = arenaH * 0.52;
    let desiredMoveX = dirX;
    let desiredMoveY = dirY;
    let desiredSpeed = 3.1;

    if (nearestOpp) {
      const oppCx = nearestOpp.x + nearestOpp.width / 2;
      const oppCy = nearestOpp.y + nearestOpp.height / 2;
      const wallMargin = 108;
      const wallAwayX =
        (oppCx < wallMargin ? 1 : 0) - (oppCx > arenaW - wallMargin ? 1 : 0);
      const wallAwayY =
        (oppCy < TOP_WALL_Y + wallMargin ? 1 : 0) - (oppCy > arenaH - wallMargin ? 1 : 0);
      const oppNearWall = wallAwayX !== 0 || wallAwayY !== 0;

      // Tangent direction perpendicular to target vector for fluid flanking/circling
      let tanX = -dirY * st.orbitSign;
      let tanY = dirX * st.orbitSign;

      // Choose the flank direction that keeps Tech Cereal Killer toward open arena space
      const toCenterX = arenaCenterX - cx;
      const toCenterY = arenaCenterY - cy;
      if (oppNearWall || cx < 95 || cx > arenaW - 95 || cy < TOP_WALL_Y + 85 || cy > arenaH - 95) {
        const dotCur = tanX * toCenterX + tanY * toCenterY;
        const dotOpp = -tanX * toCenterX + -tanY * toCenterY;
        if (dotOpp > dotCur + 25) {
          st.orbitSign *= -1;
          tanX = -tanX;
          tanY = -tanY;
        }
      }

      let radialWeight = 1.0;
      let tangentWeight = 0.25;
      let centerBias = 0;

      if (nearestOppDist > 185) {
        // Distant prey: aggressive pursuit across the simulation box
        radialWeight = 1.0;
        tangentWeight = 0.22;
        desiredSpeed = 5.1;
      } else if (nearestOppDist > 142) {
        // Entering spoon-slash range: curve smoothly onto a flanking angle
        radialWeight = (nearestOppDist - 142) / 43;
        tangentWeight = 0.72;
        desiredSpeed = 3.95;
      } else if (nearestOppDist > 106) {
        // Optimal tentacle-slash ring: strafe & circle instead of body-ramming into the opponent
        radialWeight = -0.32;
        tangentWeight = 0.92;
        desiredSpeed = 3.35;
        if (oppNearWall) {
          centerBias = 0.45;
        }
      } else {
        // Too close: backstep away toward open arena so the opponent isn't wedged or pinned
        radialWeight = -1.0;
        tangentWeight = 0.58;
        desiredSpeed = 4.25;
        if (oppNearWall) {
          centerBias = 0.7;
        }
      }

      // If opponent is against a wall and Tech Cereal Killer is directly blocking their escape inward, slide aside
      const wallAwayLen = Math.hypot(wallAwayX, wallAwayY);
      let antiPinX = 0;
      let antiPinY = 0;
      if (oppNearWall && wallAwayLen > 0 && nearestOppDist < 175) {
        const normWallX = wallAwayX / wallAwayLen;
        const normWallY = wallAwayY / wallAwayLen;
        const blockingInward = dirX * -normWallX + dirY * -normWallY;
        if (blockingInward > 0.35) {
          antiPinX = normWallX * 0.55;
          antiPinY = normWallY * 0.55;
        }
      }

      const centerLen = Math.max(1, Math.hypot(toCenterX, toCenterY));
      desiredMoveX =
        dirX * radialWeight +
        tanX * tangentWeight +
        (toCenterX / centerLen) * centerBias +
        antiPinX;
      desiredMoveY =
        dirY * radialWeight +
        tanY * tangentWeight +
        (toCenterY / centerLen) * centerBias +
        antiPinY;
    }

    const gripFactor = Math.max(0.55, Math.min(1, latchedCount / 2.0));
    const desiredLen = Math.max(0.01, Math.hypot(desiredMoveX, desiredMoveY));
    const blendPullX = (desiredMoveX / desiredLen) * 0.9 + pullSumX * 0.06;
    const blendPullY = (desiredMoveY / desiredLen) * 0.9 + pullSumY * 0.06;
    const normLen = Math.max(0.01, Math.hypot(blendPullX, blendPullY));
    const targetVx = (blendPullX / normLen) * desiredSpeed * gripFactor;
    const targetVy = (blendPullY / normLen) * desiredSpeed * gripFactor;

    const steerRate = Math.min(1, dt * 11);
    f.vx += (targetVx - f.vx) * steerRate;
    f.vy += (targetVy - f.vy) * steerRate;
    f.x += f.vx * dt * 60 * snareSlow;
    f.y += f.vy * dt * 60 * snareSlow;
  } else if (st.attackPhase === 'cross_slash_windup') {
    st.phaseElapsed += dt;
    st.backpackGlow = 0.65 + 0.35 * Math.sin(st.phaseElapsed * 28);

    const slashTarget =
      (st.slashTargetId && aliveFighters.find((o) => o.id === st!.slashTargetId)) || nearestOpp;
    let slashDist = nearestOppDist;
    if (slashTarget) {
      const tx = slashTarget.x + slashTarget.width / 2;
      const ty = slashTarget.y + slashTarget.height / 2;
      slashDist = Math.hypot(tx - cx, ty - cy);
      st.slashAngle = Math.atan2(ty - cy, tx - cx);
      st.facingLeft = tx < cx;
    }

    // Glide into ideal spoon-slash spacing (close in if far, strafe/backstep if already chest-to-chest)
    const fwdX = Math.cos(st.slashAngle);
    const fwdY = Math.sin(st.slashAngle);
    const strafeX = -fwdY * st.orbitSign;
    const strafeY = fwdX * st.orbitSign;
    const glideVx =
      slashDist > 152
        ? fwdX * 1.9 + strafeX * 0.5
        : slashDist > 112
        ? strafeX * 1.75
        : -fwdX * 1.7 + strafeX * 1.35;
    const glideVy =
      slashDist > 152
        ? fwdY * 1.9 + strafeY * 0.5
        : slashDist > 112
        ? strafeY * 1.75
        : -fwdY * 1.7 + strafeY * 1.35;
    f.vx += (glideVx - f.vx) * Math.min(1, dt * 8);
    f.vy += (glideVy - f.vy) * Math.min(1, dt * 8);
    f.x += f.vx * dt * 60 * snareSlow;
    f.y += f.vy * dt * 60 * snareSlow;

    const p = Math.min(1, st.phaseElapsed / 0.22);
    const faceDir = st.facingLeft ? -1 : 1;
    st.bodyLean = -faceDir * 0.14 * p;
    st.bodyOffX = -Math.cos(st.slashAngle) * 6 * p;
    st.bodyOffY = -Math.sin(st.slashAngle) * 6 * p;

    st.tentacles.forEach((t, idx) => {
      if (idx === st!.slashOrder[0] || idx === st!.slashOrder[1]) {
        t.mode = 'slash_coil';
        t.sawRpm = 28;
        t.sawAngle += dt * t.sawRpm;
        const sideSign = idx === st!.slashOrder[0] ? -1 : 1;
        const coilAngle = st!.slashAngle + Math.PI + sideSign * 0.95;
        const sock = getSocketWorldPos(f, idx, st!.facingLeft, st!.bodyOffX, st!.bodyOffY);
        const targetTipX = sock.x + Math.cos(coilAngle) * 58;
        const targetTipY = sock.y + Math.sin(coilAngle) * 58;
        t.tipX += (targetTipX - t.tipX) * Math.min(1, dt * 18);
        t.tipY += (targetTipY - t.tipY) * Math.min(1, dt * 18);
      } else {
        t.mode = 'grab_wall';
        t.sawRpm = 10;
        t.sawAngle += dt * t.sawRpm;
        const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
        t.anchorX = clamped.x;
        t.anchorY = clamped.y;
        t.tipX = clamped.x;
        t.tipY = clamped.y;
      }
    });

    if (st.phaseElapsed >= 0.22) {
      st.attackPhase = 'cross_slash';
      st.phaseElapsed = 0;
      st.slashHitsDone = 0;
      st.slashOrder.forEach((tid) => {
        st!.tentacles[tid].mode = 'slash_strike';
        st!.tentacles[tid].slashHitApplied = false;
      });
    }
  } else if (st.attackPhase === 'cross_slash') {
    st.phaseElapsed += dt;
    st.backpackGlow = 0.85;

    const slashTarget =
      (st.slashTargetId && aliveFighters.find((o) => o.id === st!.slashTargetId)) || nearestOpp;
    let slashDist = nearestOppDist;
    if (slashTarget) {
      const tx = slashTarget.x + slashTarget.width / 2;
      const ty = slashTarget.y + slashTarget.height / 2;
      slashDist = Math.hypot(tx - cx, ty - cy);
      st.slashAngle = Math.atan2(ty - cy, tx - cx);
      st.facingLeft = tx < cx;
    }

    // Lunge only when closing a gap; sweep laterally or step back if already in close quarters
    const fwdX = Math.cos(st.slashAngle);
    const fwdY = Math.sin(st.slashAngle);
    const strafeX = -fwdY * st.orbitSign;
    const strafeY = fwdX * st.orbitSign;
    const lungePhase = st.phaseElapsed < 0.18;
    if (slashDist > 138) {
      const push = lungePhase ? 3.0 : 0.9;
      f.vx = fwdX * push;
      f.vy = fwdY * push;
    } else if (slashDist > 106) {
      const sidePush = lungePhase ? 2.1 : 0.9;
      f.vx = strafeX * sidePush;
      f.vy = strafeY * sidePush;
    } else {
      const backPush = lungePhase ? 1.85 : 0.8;
      f.vx = -fwdX * backPush + strafeX * 1.25;
      f.vy = -fwdY * backPush + strafeY * 1.25;
    }
    f.x += f.vx * dt * 60 * snareSlow;
    f.y += f.vy * dt * 60 * snareSlow;

    const faceDir = st.facingLeft ? -1 : 1;
    st.bodyLean = faceDir * 0.18 * Math.sin((st.phaseElapsed / 0.36) * Math.PI);
    st.bodyOffX = Math.cos(st.slashAngle) * 7;
    st.bodyOffY = Math.sin(st.slashAngle) * 7;

    // Two staggered tentacle spoon sweeps
    const strikeWindows: Array<{ tid: number; start: number; dur: number; sweepSign: number }> = [
      { tid: st.slashOrder[0], start: 0.02, dur: 0.18, sweepSign: -1 },
      { tid: st.slashOrder[1], start: 0.16, dur: 0.18, sweepSign: 1 },
    ];

    st.tentacles.forEach((t, idx) => {
      const win = strikeWindows.find((w) => w.tid === idx);
      if (win) {
        t.mode = 'slash_strike';
        t.sawRpm = 38;
        t.sawAngle += dt * t.sawRpm;

        const localT = Math.max(0, Math.min(1, (st!.phaseElapsed - win.start) / win.dur));
        if (st!.phaseElapsed < win.start) {
          // Stay coiled until turn
          const coilAngle = st!.slashAngle + Math.PI + win.sweepSign * 0.95;
          const sock = getSocketWorldPos(f, idx, st!.facingLeft, st!.bodyOffX, st!.bodyOffY);
          t.tipX = sock.x + Math.cos(coilAngle) * 58;
          t.tipY = sock.y + Math.sin(coilAngle) * 58;
        } else {
          // Whip forward across a wide spoon-slash arc!
          const sweepProg = 1 - Math.pow(1 - localT, 2.2);
          const arcAngle = st!.slashAngle + win.sweepSign * (-1.05 + sweepProg * 2.1);
          const reach = 95 + Math.sin(sweepProg * Math.PI) * 95;
          t.tipX = cx + Math.cos(arcAngle) * reach;
          t.tipY = cy + Math.sin(arcAngle) * reach;

          if (!t.slashHitApplied && localT >= 0.35) {
            t.slashHitApplied = true;
            st!.slashArcs.push({
              x: cx,
              y: cy,
              angle: st!.slashAngle,
              sweepSign: win.sweepSign,
              radius: 158,
              elapsed: 0,
              duration: 0.22,
            });

            // Hit all living enemies caught in the sweep range!
            let landedAny = false;
            aliveFighters.forEach((opp) => {
              if (opp.id === f.id || !opp.isAlive || opp.isTagReserve) return;
              if (f.team && opp.team === f.team) return;
              const ox = opp.x + opp.width / 2;
              const oy = opp.y + opp.height / 2;
              const distBody = Math.hypot(ox - cx, oy - cy);
              const distTip = Math.hypot(ox - t.tipX, oy - t.tipY);
              if (distBody <= 215 || distTip <= 88) {
                landedAny = true;
                const hitX = (ox + t.tipX) * 0.5;
                const hitY = (oy + t.tipY) * 0.5;
                const rawAng = Math.atan2(oy - cy, ox - cx);
                let kx = Math.cos(rawAng);
                let ky = Math.sin(rawAng);

                // If opponent is near a wall, peel/knock them sideways & inward instead of pinning into the wall
                const kWallMargin = 105;
                const kAwayX =
                  (ox < kWallMargin ? 1 : 0) - (ox > arenaW - kWallMargin ? 1 : 0);
                const kAwayY =
                  (oy < TOP_WALL_Y + kWallMargin ? 1 : 0) - (oy > arenaH - kWallMargin ? 1 : 0);
                if (kAwayX !== 0 || kAwayY !== 0) {
                  const kAwayLen = Math.hypot(kAwayX, kAwayY);
                  const nwX = kAwayX / kAwayLen;
                  const nwY = kAwayY / kAwayLen;
                  const intoWallDot = kx * nwX + ky * nwY;
                  if (intoWallDot < 0.15) {
                    const sweepTanX = -Math.sin(st!.slashAngle) * win.sweepSign;
                    const sweepTanY = Math.cos(st!.slashAngle) * win.sweepSign;
                    kx = kx * 0.35 + nwX * 1.15 + sweepTanX * 0.55;
                    ky = ky * 0.35 + nwY * 1.15 + sweepTanY * 0.55;
                    const kLen = Math.max(0.01, Math.hypot(kx, ky));
                    kx /= kLen;
                    ky /= kLen;
                  }
                }

                const sawDmg = 75;
                applyFighterDamage(
                  f,
                  opp,
                  sawDmg,
                  kx * 3.6,
                  ky * 3.6,
                  hitX,
                  hitY,
                  `-${sawDmg}`,
                  TECH_CEREAL_KILLER_DEFAULT_DMG_COLOR,
                  false
                );
              }
            });
            if (landedAny) {
              soundEngine.playProbeThrust();
              st!.slashHitsDone += 1;
            }
          }
        }
      } else {
        // Bottom 2 tentacles keep holding onto the simulation box walls!
        t.mode = 'grab_wall';
        t.sawRpm = 10;
        t.sawAngle += dt * t.sawRpm;
        const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
        t.anchorX = clamped.x;
        t.anchorY = clamped.y;
        t.tipX = clamped.x;
        t.tipY = clamped.y;
      }
    });

    if (st.phaseElapsed >= 0.36) {
      if (st.slashHitsDone > 0 && slashTarget) {
        onCombatEvent({
          id: Math.random().toString(),
          timestamp: Date.now(),
          type: 'info',
          message: `🥄 ${f.name} stabbed ${slashTarget.name} with twin spoon tentacles!`,
          actorId: f.id,
          targetId: slashTarget.id,
          color: TECH_CEREAL_KILLER_DEFAULT_DMG_COLOR,
        });
      }
      st.attackPhase = 'stalking';
      st.phaseElapsed = 0;
      st.slashCooldown = 1.25;
      // Re-attach the 2 slashing tentacles back onto the simulation box walls
      st.slashOrder.forEach((tid) => {
        const t = st!.tentacles[tid];
        const nextAnchor = pickWallAnchorForTentacle(tid, cx, cy, dirX, dirY, arenaW, arenaH);
        t.mode = 'grab_wall';
        t.wall = nextAnchor.wall;
        t.startTipX = t.tipX;
        t.startTipY = t.tipY;
        t.anchorX = nextAnchor.x;
        t.anchorY = nextAnchor.y;
        t.reachProgress = 0;
        t.reachDuration = 0.16;
        t.stepTimer = 0.35 + Math.random() * 0.2;
      });
    }
  } else if (st.attackPhase === 'milk_saw_windup') {
    st.phaseElapsed += dt;
    const windupDur = 0.44;
    const p = Math.min(1, st.phaseElapsed / windupDur);
    st.backpackGlow = 0.55 + 0.45 * Math.sin(st.phaseElapsed * 30);

    const milkTarget =
      (st.milkTargetId && aliveFighters.find((o) => o.id === st!.milkTargetId)) || nearestOpp;
    if (milkTarget) {
      const dx = milkTarget.x + milkTarget.width / 2 - cx;
      const dy = milkTarget.y + milkTarget.height / 2 - cy;
      st.milkAimAngle = Math.atan2(dy, dx);
      st.facingLeft = dx < 0;
    }

    // Keep flexible side-drift while holding the jug instead of stalling dead
    const driftStrafe = Math.sin(st.phaseElapsed * 7) * 1.15;
    const perpAimX = -Math.sin(st.milkAimAngle);
    const perpAimY = Math.cos(st.milkAimAngle);
    f.vx += (perpAimX * driftStrafe - f.vx) * Math.min(1, dt * 5.5);
    f.vy += (perpAimY * driftStrafe - f.vy) * Math.min(1, dt * 5.5);
    f.x += f.vx * dt * 60 * snareSlow;
    f.y += f.vy * dt * 60 * snareSlow;

    const faceDir = st.facingLeft ? -1 : 1;
    st.bodyLean = -faceDir * 0.12 * p;
    st.bodyOffX = -Math.cos(st.milkAimAngle) * 5 * p;
    st.bodyOffY = -Math.sin(st.milkAimAngle) * 5 * p;

    const holdDist = 60;
    st.milkJugX = cx + Math.cos(st.milkAimAngle) * holdDist;
    st.milkJugY = cy + Math.sin(st.milkAimAngle) * (holdDist * 0.8) - 8;
    const shakeAmp = 2.6 * p;
    st.milkJugShakeX = Math.sin(st.phaseElapsed * 85) * shakeAmp;
    st.milkJugShakeY = Math.cos(st.phaseElapsed * 102) * shakeAmp * 0.7;

    if (p > 0.35 && Math.random() < 0.55) {
      spawnMilkDroplets(particles, st.milkJugX, st.milkJugY, 1, 0, -1, 0.7);
    }

    // Selected pair of tentacles clamp either flank of the Milk Gallon while the other 2 anchor the box
    const perpX = -Math.sin(st.milkAimAngle);
    const perpY = Math.cos(st.milkAimAngle);
    st.tentacles.forEach((t, idx) => {
      if (idx === st!.milkOrder[0] || idx === st!.milkOrder[1]) {
        t.mode = 'milk_hold';
        t.sawRpm = 22 + 22 * p;
        t.sawAngle += dt * t.sawRpm;
        const flankSign = idx === st!.milkOrder[0] ? -1 : 1;
        const targetTipX = st!.milkJugX + perpX * (flankSign * (34 - p * 8));
        const targetTipY = st!.milkJugY + perpY * (flankSign * (34 - p * 8));
        t.tipX += (targetTipX - t.tipX) * Math.min(1, dt * 16);
        t.tipY += (targetTipY - t.tipY) * Math.min(1, dt * 16);
      } else {
        t.mode = 'grab_wall';
        t.sawRpm = 10;
        t.sawAngle += dt * t.sawRpm;
        const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
        t.anchorX = clamped.x;
        t.anchorY = clamped.y;
        t.tipX = clamped.x;
        t.tipY = clamped.y;
      }
    });

    if (st.phaseElapsed >= windupDur) {
      st.attackPhase = 'milk_saw_slice';
      st.phaseElapsed = 0;
      st.milkSliced = false;
    }
  } else if (st.attackPhase === 'milk_saw_slice') {
    st.phaseElapsed += dt;
    const sliceDur = 0.18;
    const p = Math.min(1, st.phaseElapsed / sliceDur);
    st.backpackGlow = 1.0;

    f.vx *= Math.pow(0.88, dt * 60);
    f.vy *= Math.pow(0.88, dt * 60);
    f.x += f.vx * dt * 60 * snareSlow;
    f.y += f.vy * dt * 60 * snareSlow;

    const faceDir = st.facingLeft ? -1 : 1;
    st.bodyLean = faceDir * 0.16 * Math.sin(p * Math.PI);
    st.bodyOffX = Math.cos(st.milkAimAngle) * 6 * (1 - p);
    st.bodyOffY = Math.sin(st.milkAimAngle) * 6 * (1 - p);

    const perpX = -Math.sin(st.milkAimAngle);
    const perpY = Math.cos(st.milkAimAngle);
    const fwdX = Math.cos(st.milkAimAngle);
    const fwdY = Math.sin(st.milkAimAngle);

    // Slam both attacking tentacle spoons right across one another through the Milk Gallon!
    st.tentacles.forEach((t, idx) => {
      if (idx === st!.milkOrder[0] || idx === st!.milkOrder[1]) {
        t.mode = 'milk_slice';
        t.sawRpm = 44;
        t.sawAngle += dt * t.sawRpm;
        const crossSign = idx === st!.milkOrder[0] ? 1 : -1;
        t.tipX = st!.milkJugX + perpX * (crossSign * 30 * p) + fwdX * 14 * p;
        t.tipY = st!.milkJugY + perpY * (crossSign * 30 * p) + fwdY * 14 * p;
      } else {
        t.mode = 'grab_wall';
        t.sawRpm = 10;
        t.sawAngle += dt * t.sawRpm;
        const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
        t.anchorX = clamped.x;
        t.anchorY = clamped.y;
        t.tipX = clamped.x;
        t.tipY = clamped.y;
      }
    });

    if (!st.milkSliced && p >= 0.3) {
      st.milkSliced = true;
      const ox = st.milkJugX;
      const oy = st.milkJugY;

      st.slashArcs.push({
        x: ox,
        y: oy,
        angle: st.milkAimAngle,
        sweepSign: 1,
        radius: 56,
        elapsed: 0,
        duration: 0.2,
      });
      st.milkSplashes.push({
        x: ox,
        y: oy,
        angle: (Math.random() - 0.5) * 0.3,
        size: 74,
        elapsed: 0,
        duration: 0.44,
        flipX: Math.random() < 0.5,
      });
      spawnMilkDroplets(particles, ox, oy, 16, fwdX, fwdY, 1.35);
      spawnSteelSparks(particles, ox, oy, 8, fwdX, fwdY, 1.0);

      // Launch the 2 saw-split halves of the Milk Gallon!
      const halfAngles = [-0.14, 0.14];
      halfAngles.forEach((offsetA, hIdx) => {
        const ang = st!.milkAimAngle + offsetA;
        const spd = 8.4;
        st!.breakfastProjectiles.push({
          id: st!.nextProjId++,
          kind: hIdx === 0 ? 'milk_half_left' : 'milk_half_right',
          x: ox + perpX * (hIdx === 0 ? -10 : 10),
          y: oy + perpY * (hIdx === 0 ? -10 : 10),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          rot: st!.milkAimAngle + (hIdx === 0 ? -0.35 : 0.35),
          rotSpeed: hIdx === 0 ? -9.5 : 9.5,
          size: 46,
          damage: 70,
          spriteIdx: 0,
          lifetime: 0,
          maxLifetime: 2.2,
          hitIds: new Set(),
        });
      });

      // Launch 6 razor-toasted Froot-Loop cereal shrapnel rings in a crisp cone!
      const loopOffsets = [-0.32, -0.19, -0.06, 0.06, 0.19, 0.32];
      loopOffsets.forEach((offsetA, lIdx) => {
        const ang = st!.milkAimAngle + offsetA;
        const spd = 10.6 + (lIdx % 2) * 1.1;
        st!.breakfastProjectiles.push({
          id: st!.nextProjId++,
          kind: 'froot_loop',
          x: ox,
          y: oy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (lIdx % 2 === 0 ? 1 : -1) * 16,
          size: 24,
          damage: 22,
          spriteIdx: Math.floor(Math.random() * 6),
          lifetime: 0,
          maxLifetime: 1.8,
          hitIds: new Set(),
        });
      });

      const targetName =
        (st.milkTargetId && aliveFighters.find((o) => o.id === st!.milkTargetId)?.name) ||
        nearestOpp?.name ||
        'an opponent';
      onCombatEvent({
        id: Math.random().toString(),
        timestamp: Date.now(),
        type: 'powerup',
        message: `🥄 ${f.name} smashed a milk gallon in half with twin spoons at ${targetName}!`,
        actorId: f.id,
        color: TECH_CEREAL_KILLER_DEFAULT_DMG_COLOR,
      });
    }

    if (st.phaseElapsed >= sliceDur) {
      st.attackPhase = 'milk_saw_recover';
      st.phaseElapsed = 0;
      st.milkOrder.forEach((tid, orderIdx) => {
        const t = st!.tentacles[tid];
        const pick = pickWallAnchorForTentacle(tid, cx, cy, dirX, dirY, arenaW, arenaH);
        t.mode = 'grab_wall';
        t.wall = pick.wall;
        t.startTipX = t.tipX;
        t.startTipY = t.tipY;
        t.anchorX = pick.x;
        t.anchorY = pick.y;
        t.reachProgress = 0;
        t.reachDuration = 0.13;
        t.stepTimer = 0.25 + orderIdx * 0.12;
      });
    }
  } else if (st.attackPhase === 'milk_saw_recover') {
    st.phaseElapsed += dt;
    st.backpackGlow += (0.3 - st.backpackGlow) * Math.min(1, dt * 8);
    st.bodyLean *= Math.pow(0.78, dt * 60);
    f.vx *= Math.pow(0.78, dt * 60);
    f.vy *= Math.pow(0.78, dt * 60);
    f.x += f.vx * dt * 60 * snareSlow;
    f.y += f.vy * dt * 60 * snareSlow;

    st.tentacles.forEach((t) => {
      t.mode = 'grab_wall';
      t.sawRpm = 14;
      t.sawAngle += dt * t.sawRpm;
      if (t.reachProgress < 1) {
        t.reachProgress = Math.min(1, t.reachProgress + dt / Math.max(0.05, t.reachDuration));
        const ease = 1 - Math.pow(1 - t.reachProgress, 2.4);
        t.tipX = t.startTipX + (t.anchorX - t.startTipX) * ease;
        t.tipY = t.startTipY + (t.anchorY - t.startTipY) * ease;
        if (t.reachProgress >= 1) {
          spawnSteelSparks(particles, t.anchorX, t.anchorY, 4, cx - t.anchorX, cy - t.anchorY, 0.85);
        }
      } else {
        const clamped = clampToBoxWall(t.wall, t.anchorX, t.anchorY, arenaW, arenaH);
        t.anchorX = clamped.x;
        t.anchorY = clamped.y;
        t.tipX = clamped.x;
        t.tipY = clamped.y;
      }
    });

    if (st.phaseElapsed >= 0.2) {
      st.attackPhase = 'stalking';
      st.phaseElapsed = 0;
      st.milkCooldown = 3.2;
      st.slashCooldown = Math.max(st.slashCooldown, 0.45);
    }
  }

  // Strictly clamp Tech Cereal Killer inside the simulation box
  if (f.x < 0) {
    f.x = 0;
    if (f.vx < 0) f.vx = 0;
  } else if (f.x + f.width > arenaW) {
    f.x = Math.max(0, arenaW - f.width);
    if (f.vx > 0) f.vx = 0;
  }
  if (f.y < TOP_WALL_Y) {
    f.y = TOP_WALL_Y;
    if (f.vy < 0) f.vy = 0;
  } else if (f.y + f.height > arenaH) {
    f.y = Math.max(TOP_WALL_Y, arenaH - f.height);
    if (f.vy > 0) f.vy = 0;
  }

  return { skipStandardMovement: true };
}

// =========================================================================
// Photorealistic Steel & Cutout Canvas Rendering:
// Tech Backpack + 4 Articulated Greyish Iron Tentacles + Silver Spoons
// =========================================================================

function drawWallClamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  wall: SimBoxWall
) {
  ctx.save();
  ctx.translate(x, y);
  const wallNormalAngle =
    wall === 'left'
      ? 0
      : wall === 'right'
      ? Math.PI
      : wall === 'top'
      ? Math.PI * 0.5
      : -Math.PI * 0.5;
  ctx.rotate(wallNormalAngle);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 2;

  // Forged steel twin-jaw clamp biting onto the simulation box edge
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.scale(1, side);
    const jawGrad = ctx.createLinearGradient(-4, 2, 13, 15);
    jawGrad.addColorStop(0, '#1f2937');
    jawGrad.addColorStop(0.45, '#4b5563');
    jawGrad.addColorStop(1, '#111827');
    ctx.fillStyle = jawGrad;
    ctx.strokeStyle = '#141518';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-5, 13);
    ctx.lineTo(13, 8);
    ctx.lineTo(13, 3.5);
    ctx.lineTo(4, 3.5);
    ctx.lineTo(0, 7);
    ctx.lineTo(-5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Heavy forged center clamp yoke & steel pivot pin
  const yokeGrad = ctx.createLinearGradient(-6, -8, 12, 8);
  yokeGrad.addColorStop(0, '#6c717a');
  yokeGrad.addColorStop(0.5, '#3d4047');
  yokeGrad.addColorStop(1, '#1f2125');
  ctx.fillStyle = yokeGrad;
  ctx.strokeStyle = '#111214';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-2, -6.5, 12, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Machined steel pivot rivet
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#c5cad1';
  ctx.beginPath();
  ctx.arc(4, 0, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#181a1d';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function drawSpoonHead(
  ctx: CanvasRenderingContext2D,
  wristX: number,
  wristY: number,
  tipX: number,
  tipY: number,
  tentacle: IronTentacleState,
  isHot: boolean,
  isWallGrabbing: boolean,
  spoonImg?: HTMLImageElement | null,
  milkJugX?: number,
  milkJugY?: number
) {
  if (isWallGrabbing) {
    drawWallClamp(ctx, tipX, tipY, tentacle.wall);
  }

  const dirAng = Math.atan2(tipY - wristY, tipX - wristX);
  let spoonAimAngle = dirAng;
  if (tentacle.mode === 'flail') {
    spoonAimAngle = dirAng + tentacle.sawAngle * 0.45;
  } else if (tentacle.mode === 'slash_coil') {
    spoonAimAngle = dirAng + tentacle.elbowSign * 0.55;
  } else if (
    tentacle.mode === 'milk_hold' &&
    milkJugX !== undefined &&
    milkJugY !== undefined
  ) {
    spoonAimAngle = Math.atan2(milkJugY - tipY, milkJugX - tipX);
  }

  const isStriking =
    tentacle.mode === 'slash_strike' || tentacle.mode === 'milk_slice';
  const spoonW = isStriking ? 68 : 54;
  const spoonH =
    spoonImg && spoonImg.naturalWidth > 0
      ? Math.round(spoonW * (spoonImg.naturalHeight / spoonImg.naturalWidth))
      : Math.round(spoonW * 0.43);

  // 1. Silver Cereal Spoon mounted into the tentacle's rotary chuck
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(spoonAimAngle);

  // Strike glint streak when lunging or slamming spoons
  if (isStriking || tentacle.sawRpm >= 26) {
    ctx.save();
    ctx.strokeStyle = isHot ? 'rgba(255, 224, 130, 0.45)' : 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.lineTo(spoonW * 0.85, -3);
    ctx.stroke();
    ctx.restore();
  }

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 1.5;
  ctx.shadowOffsetY = 2.5;

  if (spoonImg && spoonImg.complete && spoonImg.naturalWidth > 0) {
    ctx.save();
    if (Math.cos(spoonAimAngle) >= 0) {
      ctx.scale(-1, 1);
      ctx.rotate(0.305);
    } else {
      ctx.rotate(-2.836);
    }
    ctx.drawImage(spoonImg, -spoonW * 0.88, -spoonH * 0.14, spoonW, spoonH);
    ctx.restore();
  } else {
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-2, -2.5, spoonW * 0.65, 5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(spoonW * 0.72, 0, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 2. Machined iron rotary clamp chuck holding the spoon handle
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(dirAng);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;

  const chuckGrad = ctx.createLinearGradient(0, -10, 0, 10);
  chuckGrad.addColorStop(0, '#1f2937');
  chuckGrad.addColorStop(0.28, '#64748b');
  chuckGrad.addColorStop(0.45, '#cbd5e1');
  chuckGrad.addColorStop(0.75, '#475569');
  chuckGrad.addColorStop(1, '#111827');

  ctx.fillStyle = chuckGrad;
  ctx.strokeStyle = '#121316';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-16, -7.5, 19, 15, 4);
  ctx.fill();
  ctx.stroke();

  // Cooling rib slots on chuck housing
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#16181c';
  ctx.lineWidth = 1.3;
  for (let vx = -12; vx <= -6; vx += 3) {
    ctx.beginPath();
    ctx.moveTo(vx, -5);
    ctx.lineTo(vx, 5);
    ctx.stroke();
  }

  // Steel clamp bolt over spoon handle mount
  const capGrad = cCapGrad(ctx);
  ctx.fillStyle = capGrad;
  ctx.strokeStyle = '#141518';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function cCapGrad(ctx: CanvasRenderingContext2D): CanvasGradient {
  const g = ctx.createLinearGradient(-5, -5, 5, 5);
  g.addColorStop(0, '#d5d9df');
  g.addColorStop(0.5, '#686d75');
  g.addColorStop(1, '#222428');
  return g;
}

function drawIronTentacle(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  tentacle: IronTentacleState,
  isHot: boolean,
  spoonImg?: HTMLImageElement | null,
  milkJugX?: number,
  milkJugY?: number
) {
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) return;

  // Articulated 2-control cubic spline for heavy robotic weight & natural S/C mechanical curve
  const nx = -dy / dist;
  const ny = dx / dist;
  const bendMag = Math.min(86, dist * 0.25) * tentacle.elbowSign;
  const c1x = sx + dx * 0.34 + nx * bendMag * 1.05;
  const c1y = sy + dy * 0.34 + ny * bendMag * 1.05 - 6;
  const c2x = sx + dx * 0.72 + nx * bendMag * 0.42;
  const c2y = sy + dy * 0.72 + ny * bendMag * 0.42 + 4;

  const evalCubic = (t: number) => {
    const u = 1 - t;
    const uu = u * u;
    const tt = t * t;
    const uuu = uu * u;
    const ttt = tt * t;
    const x = uuu * sx + 3 * uu * t * c1x + 3 * u * tt * c2x + ttt * tx;
    const y = uuu * sy + 3 * uu * t * c1y + 3 * u * tt * c2y + ttt * ty;
    const txv =
      3 * uu * (c1x - sx) + 6 * u * t * (c2x - c1x) + 3 * tt * (tx - c2x);
    const tyv =
      3 * uu * (c1y - sy) + 6 * u * t * (c2y - c1y) + 3 * tt * (ty - c2y);
    return { x, y, ang: Math.atan2(tyv, txv) };
  };

  // Pull saw wrist slightly back along final tangent so chuck sits behind blade center
  const endPt = evalCubic(0.95);

  ctx.save();

  // 1. Cast studio drop shadow + dark braided hydraulic inner cable
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 1.5;
  ctx.shadowOffsetY = 3.5;

  ctx.strokeStyle = '#191a1d';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
  ctx.stroke();
  ctx.restore();

  // Subtle ribbed rubber conduit highlight inside the gaps
  ctx.strokeStyle = '#383b42';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
  ctx.stroke();

  // 2. Shoulder hydraulic piston & corrugated rubber boot emerging from backpack socket
  const startPt = evalCubic(0.06);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(startPt.ang);
  const bootGrad = ctx.createLinearGradient(0, -10, 0, 10);
  bootGrad.addColorStop(0, '#17181b');
  bootGrad.addColorStop(0.35, '#4c5058');
  bootGrad.addColorStop(0.65, '#2b2d32');
  bootGrad.addColorStop(1, '#111214');
  ctx.fillStyle = bootGrad;
  ctx.strokeStyle = '#0d0e10';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-2, -9.5, 18, 19, 3);
  ctx.fill();
  ctx.stroke();
  // Chrome actuator rod
  ctx.fillStyle = '#cfd4db';
  ctx.fillRect(14, -3.5, 12, 7);
  ctx.strokeStyle = '#32353b';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, -3.5, 12, 7);
  ctx.restore();

  // 3. Tightly spaced tapered cylindrical steel vertebrae shells (realistic metallic lighting!)
  const segCount = Math.max(5, Math.min(28, Math.floor(dist / 12.5)));
  for (let i = 1; i < segCount; i++) {
    const t = i / segCount;
    const pt = evalCubic(t);
    // Taper smoothly from heavy base near backpack down to wrist
    const halfH = 10.6 - t * 4.4;
    const segLen = Math.min(11.5, Math.max(6.8, (dist / segCount) * 0.88));
    const halfL = segLen * 0.5;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.ang);

    // 5-stop photographic cylindrical greyish steel gradient perpendicular to arm axis
    const cylGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
    cylGrad.addColorStop(0, '#111827');
    cylGrad.addColorStop(0.22, '#374151');
    cylGrad.addColorStop(0.38, '#cbd5e1'); // gunmetal steel specular ridge
    cylGrad.addColorStop(0.65, '#4b5563');
    cylGrad.addColorStop(0.88, '#1f2937');
    cylGrad.addColorStop(1, '#374151'); // subtle bounce rim light

    ctx.fillStyle = cylGrad;
    ctx.strokeStyle = '#121316';
    ctx.lineWidth = 1.25;

    // Slightly chamfered trapezoidal mechanical vertebra shell
    ctx.beginPath();
    ctx.moveTo(-halfL, -halfH * 0.86);
    ctx.lineTo(halfL * 0.88, -halfH);
    ctx.lineTo(halfL, -halfH * 0.72);
    ctx.lineTo(halfL, halfH * 0.72);
    ctx.lineTo(halfL * 0.88, halfH);
    ctx.lineTo(-halfL, halfH * 0.86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle machined seam highlight line near leading edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.62, -halfH * 0.84);
    ctx.lineTo(halfL * 0.62, halfH * 0.84);
    ctx.stroke();

    // Small machined pin rivets on top & bottom flanks on alternating segments
    if (i % 2 === 0 && halfH > 7.2) {
      ctx.fillStyle = '#1a1c20';
      ctx.beginPath();
      ctx.arc(0, -halfH * 0.56, 1.35, 0, Math.PI * 2);
      ctx.arc(0, halfH * 0.56, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cfd4db';
      ctx.beginPath();
      ctx.arc(-0.3, -halfH * 0.56 - 0.3, 0.6, 0, Math.PI * 2);
      ctx.arc(-0.3, halfH * 0.56 - 0.3, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 4. Cereal Killer's silver spoon + rotary chuck + wall clamp at tip
  const isGrabbing =
    tentacle.mode === 'grab_wall' && tentacle.reachProgress >= 0.96;
  drawSpoonHead(
    ctx,
    endPt.x,
    endPt.y,
    tx,
    ty,
    tentacle,
    isHot,
    isGrabbing,
    spoonImg,
    milkJugX,
    milkJugY
  );

  ctx.restore();
}

export function drawTechCerealKillerBackLayer(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  st: TechCerealKillerState,
  _isFightOver: boolean,
  spoonImg?: HTMLImageElement | null
) {
  const cx = f.x + f.width / 2 + st.bodyOffX;
  const cy = f.y + f.height / 2 + st.bodyOffY;
  const backShift = st.facingLeft ? 10 : -10;
  const packX = cx + backShift;
  const packY = cy - 4;
  const isHot =
    st.attackPhase === 'cross_slash_windup' ||
    st.attackPhase === 'cross_slash' ||
    st.attackPhase === 'milk_saw_windup' ||
    st.attackPhase === 'milk_saw_slice';

  // 1. Draw wall-grabbing / coiling / flailing iron tentacles behind torso
  st.tentacles.forEach((t, idx) => {
    const isFrontAttack =
      t.mode === 'slash_strike' || t.mode === 'milk_hold' || t.mode === 'milk_slice';
    if (isFrontAttack) return;
    const sock = getSocketWorldPos(f, idx, st.facingLeft, st.bodyOffX, st.bodyOffY);
    drawIronTentacle(
      ctx,
      sock.x,
      sock.y,
      t.tipX,
      t.tipY,
      t,
      isHot,
      spoonImg,
      st.milkJugX,
      st.milkJugY
    );
  });

  // 2. Draw Industrial Brushed-Steel Tech Backpack behind Cereal Killer
  ctx.save();
  ctx.translate(packX, packY);
  ctx.rotate(st.bodyLean * 0.8);

  // Outer armored steel chassis with chamfered octagonal corners
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 4;

  const chassisGrad = ctx.createLinearGradient(-34, -40, 34, 40);
  chassisGrad.addColorStop(0, '#475569');
  chassisGrad.addColorStop(0.28, '#334155');
  chassisGrad.addColorStop(0.65, '#1e293b');
  chassisGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = chassisGrad;
  ctx.strokeStyle = '#111214';
  ctx.lineWidth = 2.0;

  ctx.beginPath();
  ctx.moveTo(-26, -40);
  ctx.lineTo(26, -40);
  ctx.lineTo(35, -31);
  ctx.lineTo(35, 31);
  ctx.lineTo(26, 38);
  ctx.lineTo(-26, 38);
  ctx.lineTo(-35, 31);
  ctx.lineTo(-35, -31);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Inner machined aluminum plate & heat-sink louvers
  const plateGrad = ctx.createLinearGradient(-26, -33, 26, 30);
  plateGrad.addColorStop(0, '#848a94');
  plateGrad.addColorStop(0.35, '#545861');
  plateGrad.addColorStop(0.85, '#31343a');
  plateGrad.addColorStop(1, '#23252a');
  ctx.fillStyle = plateGrad;
  ctx.strokeStyle = '#1a1c20';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-26, -33, 52, 62, 5);
  ctx.fill();
  ctx.stroke();

  // Dark cooling louver vents at top & bottom of backpack
  ctx.fillStyle = '#16181b';
  [-25, -20, 17, 22].forEach((vy) => {
    ctx.beginPath();
    ctx.roundRect(-16, vy, 32, 2.8, 1.2);
    ctx.fill();
  });

  // Recessed turbine housing & small tungsten status pilot lamp
  const hubGrad = ctx.createRadialGradient(-2, -3, 1, 0, -2, 11);
  hubGrad.addColorStop(0, '#3a3d44');
  hubGrad.addColorStop(0.7, '#1d1f23');
  hubGrad.addColorStop(1, '#585d66');
  ctx.fillStyle = hubGrad;
  ctx.strokeStyle = '#111214';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const glowAlpha = Math.max(0.3, Math.min(1, st.backpackGlow));
  ctx.fillStyle = `rgba(255, 184, 0, ${glowAlpha})`;
  ctx.beginPath();
  ctx.arc(0, -2, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(-1.2, -3.2, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // 4 Heavy Steel Gimbal Socket Ports (TL, TR, BL, BR)
  [
    [-28, -24],
    [28, -24],
    [-28, 16],
    [28, 16],
  ].forEach(([px, py]) => {
    const sockGrad = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 10);
    sockGrad.addColorStop(0, '#adb3bc');
    sockGrad.addColorStop(0.45, '#595e66');
    sockGrad.addColorStop(1, '#1d1f23');
    ctx.fillStyle = sockGrad;
    ctx.strokeStyle = '#101114';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#15171a';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export interface TechCerealFrontAssets {
  milkGallonImg?: HTMLImageElement | null;
  milkSplashImg?: HTMLImageElement | null;
  frootLoopImgs?: HTMLImageElement[];
  spoonImg?: HTMLImageElement | null;
}

export function drawTechCerealKillerFrontLayer(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  st: TechCerealKillerState,
  assets?: TechCerealFrontAssets
) {
  const cx = f.x + f.width / 2 + st.bodyOffX;
  const cy = f.y + f.height / 2 + st.bodyOffY;
  const isHot =
    st.attackPhase === 'cross_slash' ||
    st.attackPhase === 'milk_saw_windup' ||
    st.attackPhase === 'milk_saw_slice';

  // 1. Matte black tactical webbing harness straps + brushed steel buckles
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(st.bodyLean);
  const strapDir = st.facingLeft ? -1 : 1;

  ctx.strokeStyle = '#1c1e22';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-19 * strapDir, -24);
  ctx.lineTo(-9 * strapDir, 8);
  ctx.stroke();

  // Subtle woven strap highlight edge
  ctx.strokeStyle = '#474b53';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-18 * strapDir, -22);
  ctx.lineTo(-10 * strapDir, 6);
  ctx.stroke();

  // Brushed steel chest buckle clip
  ctx.save();
  ctx.translate(-13 * strapDir, -8);
  ctx.rotate(-0.28 * strapDir);
  ctx.fillStyle = '#9ca3af';
  ctx.strokeStyle = '#181a1d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-4.5, -3.5, 9, 7, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // 1b. Held Milk Gallon while top buzz saws clamp and saw through it
  const milkImg = assets?.milkGallonImg;
  const showWholeHeldJug =
    st.attackPhase === 'milk_saw_windup' ||
    (st.attackPhase === 'milk_saw_slice' && !st.milkSliced);
  if (showWholeHeldJug) {
    ctx.save();
    ctx.translate(st.milkJugX + st.milkJugShakeX, st.milkJugY + st.milkJugShakeY);
    ctx.rotate(Math.sin(st.phaseElapsed * 42) * 0.08);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    const jugH = 56;
    if (milkImg && milkImg.complete && milkImg.naturalWidth > 0) {
      const jugW = Math.round(jugH * (milkImg.naturalWidth / milkImg.naturalHeight));
      ctx.drawImage(milkImg, -jugW / 2, -jugH / 2, jugW, jugH);
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-18, -24, 36, 48, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-7, -28, 14, 6);
    }
    ctx.restore();
  }

  // 2. Draw slashing / milk-prep spoon tentacles ON TOP of torso
  st.tentacles.forEach((t, idx) => {
    const isFrontAttack =
      t.mode === 'slash_strike' || t.mode === 'milk_hold' || t.mode === 'milk_slice';
    if (!isFrontAttack) return;
    const sock = getSocketWorldPos(f, idx, st.facingLeft, st.bodyOffX, st.bodyOffY);
    drawIronTentacle(
      ctx,
      sock.x,
      sock.y,
      t.tipX,
      t.tipY,
      t,
      isHot,
      assets?.spoonImg,
      st.milkJugX,
      st.milkJugY
    );
  });

  // 3. Draw active saw-split Milk Gallon halves & Froot-Loop cereal shrapnel
  const fallbackLoopColors = ['#4ade80', '#fb923c', '#facc15', '#f43f5e', '#a855f7', '#38bdf8'];
  const frootImgs = assets?.frootLoopImgs;
  st.breakfastProjectiles.forEach((bp) => {
    ctx.save();
    ctx.translate(bp.x, bp.y);
    ctx.rotate(bp.rot);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;

    if (bp.kind === 'froot_loop') {
      const loopImg = frootImgs && frootImgs[bp.spriteIdx];
      if (loopImg && loopImg.complete && loopImg.naturalWidth > 0) {
        ctx.drawImage(loopImg, -bp.size / 2, -bp.size / 2, bp.size, bp.size);
      } else {
        ctx.strokeStyle = fallbackLoopColors[bp.spriteIdx % fallbackLoopColors.length];
        ctx.lineWidth = Math.max(3, bp.size * 0.28);
        ctx.beginPath();
        ctx.arc(0, 0, bp.size * 0.32, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Saw-sliced left or right half of the Milk Gallon cutout!
      const isLeft = bp.kind === 'milk_half_left';
      const jugH = bp.size;
      if (milkImg && milkImg.complete && milkImg.naturalWidth > 0) {
        const iw = milkImg.naturalWidth;
        const ih = milkImg.naturalHeight;
        const jugW = Math.round(jugH * (iw / ih));
        const sx = isLeft ? 0 : iw * 0.5;
        const sw = iw * 0.5;
        ctx.drawImage(
          milkImg,
          sx,
          0,
          sw,
          ih,
          isLeft ? -jugW * 0.48 : 0,
          -jugH / 2,
          jugW * 0.48,
          jugH
        );
        // Clean glossy milk cross-section along the freshly sawed cut edge
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(isLeft ? -2 : 0, -jugH * 0.38, 2.5, jugH * 0.76);
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(isLeft ? -14 : 0, -18, 14, 36, 4);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  });

  // 4. Milk Splash crown bursts when jug is sawed in half or halves hit
  const splashImg = assets?.milkSplashImg;
  st.milkSplashes.forEach((splash) => {
    const p = Math.min(1, splash.elapsed / splash.duration);
    const alpha = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.85);
    if (alpha <= 0.01) return;
    const scale = 0.55 + 0.55 * (1 - Math.pow(1 - Math.min(1, p / 0.35), 2));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(splash.x, splash.y);
    ctx.rotate(splash.angle);
    ctx.scale(splash.flipX ? -scale : scale, scale);
    if (splashImg && splashImg.complete && splashImg.naturalWidth > 0) {
      const drawH = splash.size;
      const drawW = Math.round(drawH * (splashImg.naturalWidth / splashImg.naturalHeight));
      ctx.drawImage(splashImg, -drawW / 2, -drawH * 0.75, drawW, drawH);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(0, 0, splash.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // 5. Sharp photographic steel wind-slash streaks (matching realistic weapon slashes)
  st.slashArcs.forEach((arc) => {
    const p = Math.min(1, arc.elapsed / arc.duration);
    const alpha = (1 - p) * 0.85;
    ctx.save();
    ctx.translate(arc.x, arc.y);
    ctx.globalAlpha = alpha;
    const startA = arc.angle - arc.sweepSign * 0.9;
    const endA = arc.angle + arc.sweepSign * (0.9 * Math.min(1, p * 1.45));

    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, startA, endA, arc.sweepSign < 0);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = Math.max(1.5, 5.5 * (1 - p));
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, arc.radius - 5, startA, endA, arc.sweepSign < 0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = Math.max(1, 2.2 * (1 - p));
    ctx.stroke();
    ctx.restore();
  });
}
