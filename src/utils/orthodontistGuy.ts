import { Fighter, Particle, CombatEvent } from '../types/simulation';
import { soundEngine } from '../services/audio';
import type { ApplyDamageFn } from './techCerealKiller';

export const ORTHODONTIST_DEFAULT_DMG_COLOR = '#FFB800';

export const isOrthodontistGuyFighter = (f: Fighter): boolean =>
  f.id === 'orthodontist_guy' ||
  f.id.startsWith('orthodontist_guy_') ||
  f.projectileType === 'orthodontist_boss';

export type OrthodontistMode = 'idle' | 'probe' | 'weingart';

export interface OrthoProbeState {
  elapsed: number;
  duration: number;
  facingLeft: boolean;
  thrustCooldown: number;
  thrustActive: boolean;
  thrustElapsed: number;
  thrustDuration: number;
  thrustAngle: number;
  thrustTargetX: number;
  thrustTargetY: number;
}

export interface OrthoWeingartGrabState {
  phase: 'buildup' | 'lunge';
  targetId: string;
  elapsed: number;
  phaseDuration: number;
  facingLeft: boolean;
  angle: number;
  startX: number;
  startY: number;
  impactX: number;
  impactY: number;
  hitApplied: boolean;
}

export interface OrthodontistGuyState {
  mode: OrthodontistMode;
  facingLeft: boolean;
  isReachingBag: boolean;
  bagSoundPlayed: boolean;
  winTimeMs: number | null;
  probe: OrthoProbeState | null;
  weingartCooldown: number;
  missSlowTimer: number;
  weingartGrab: OrthoWeingartGrabState | null;
}

const TOP_WALL_Y = 36;
const WEINGART_BUILDUP_DURATION = 0.56;
const WEINGART_AIM_LOCK_TIME = 0.44;
const WEINGART_CHARGE_DURATION = 0.36;
const WEINGART_CHARGE_SPEED = 920;
const WEINGART_HIT_FOLLOW_DURATION = 0.26;
const WEINGART_HIT_KO_DURATION = 0.85;
const WEINGART_LUNGE_DAMAGE = 240;
const WEINGART_COOLDOWN = 5.2;
const WEINGART_MISS_SLOW_DURATION = 1.75;

export function createOrthodontistGuyState(f: Fighter): OrthodontistGuyState {
  return {
    mode: 'idle',
    facingLeft: f.vx < 0,
    isReachingBag: false,
    bagSoundPlayed: false,
    winTimeMs: null,
    probe: null,
    weingartCooldown: 2.2,
    missSlowTimer: 0,
    weingartGrab: null,
  };
}

export function clearOrthodontistMatchAudio(stateMap: Map<string, OrthodontistGuyState>) {
  stateMap.forEach((st) => {
    if (st.bagSoundPlayed) {
      st.bagSoundPlayed = false;
      soundEngine.stopDentistBagSearch();
    }
  });
}

export function cleanupOrthodontistFighter(
  fighterId: string,
  stateMap: Map<string, OrthodontistGuyState>
) {
  const st = stateMap.get(fighterId);
  if (st?.bagSoundPlayed) {
    soundEngine.stopDentistBagSearch();
  }
  stateMap.delete(fighterId);
}

export function updateOrthodontistGuy(params: {
  f: Fighter;
  dt: number;
  arenaW: number;
  arenaH: number;
  aliveFighters: Fighter[];
  nearestOpp: Fighter | null;
  nearestOppDist: number;
  stateMap: Map<string, OrthodontistGuyState>;
  particles?: Particle[];
  applyFighterDamage: ApplyDamageFn;
  onCombatEvent: (e: CombatEvent) => void;
  isExternallyControlled: boolean;
  isMatchLocked: boolean;
  isFightOver: boolean;
  hasBagImg: boolean;
  nowMs: number;
}): {
  isProbeActive: boolean;
  isReachingBag: boolean;
  isWeingartActive: boolean;
  isMissSlowed: boolean;
  hasWaitedVictoryPose: boolean;
} {
  const {
    f,
    dt,
    arenaW,
    arenaH,
    aliveFighters,
    nearestOpp,
    nearestOppDist,
    stateMap,
    particles,
    applyFighterDamage,
    onCombatEvent,
    isExternallyControlled,
    isMatchLocked,
    isFightOver,
    hasBagImg,
    nowMs,
  } = params;

  let st = stateMap.get(f.id);
  if (!st) {
    st = createOrthodontistGuyState(f);
    stateMap.set(f.id, st);
  }

  // Victory pose delay (1.5s like Dentist Guy)
  if (isFightOver) {
    if (st.winTimeMs === null) {
      st.winTimeMs = nowMs;
    }
  } else {
    st.winTimeMs = null;
  }
  const hasWaitedVictoryPose = st.winTimeMs !== null && nowMs - st.winTimeMs >= 1500;

  if (isMatchLocked) {
    return {
      isProbeActive: Boolean(st.probe),
      isReachingBag: st.isReachingBag,
      isWeingartActive: Boolean(st.weingartGrab),
      isMissSlowed: st.missSlowTimer > 0,
      hasWaitedVictoryPose,
    };
  }

  if (isExternallyControlled && st.weingartGrab) {
    st.weingartGrab = null;
    st.weingartCooldown = Math.max(st.weingartCooldown, 1.5);
    st.mode = st.probe ? 'probe' : 'idle';
  }

  if (isFightOver && st.weingartGrab) {
    if (
      st.weingartGrab.phase === 'buildup' ||
      !st.weingartGrab.hitApplied ||
      st.weingartGrab.elapsed >= st.weingartGrab.phaseDuration
    ) {
      st.weingartGrab = null;
      st.mode = 'idle';
    }
  }

  const fCenterX = f.x + f.width / 2;
  const fCenterY = f.y + f.height / 2;
  const maxFighterX = Math.max(0, arenaW - f.width);
  const maxFighterY = Math.max(TOP_WALL_Y, arenaH - f.height);

  // Decay post-miss slowdown & ability cooldown
  if (st.missSlowTimer > 0 && !isFightOver) {
    st.missSlowTimer = Math.max(0, st.missSlowTimer - dt);
  }
  if (!st.weingartGrab && !isFightOver && !isExternallyControlled && st.weingartCooldown > 0) {
    st.weingartCooldown = Math.max(0, st.weingartCooldown - dt);
  }

  const canTriggerWeingart =
    !st.weingartGrab &&
    st.weingartCooldown <= 0 &&
    st.missSlowTimer <= 0 &&
    !isFightOver &&
    !isExternallyControlled &&
    Boolean(nearestOpp) &&
    !st.probe?.thrustActive;

  const chargeTriggerRange = Math.max(f.width, f.height) * 2.65;
  if (canTriggerWeingart && nearestOpp && nearestOppDist <= chargeTriggerRange) {
    const oppCx = nearestOpp.x + nearestOpp.width / 2;
    const oppCy = nearestOpp.y + nearestOpp.height / 2;
    const angle = Math.atan2(oppCy - fCenterY, oppCx - fCenterX);

    if (st.bagSoundPlayed) {
      st.bagSoundPlayed = false;
      soundEngine.stopDentistBagSearch();
    }
    st.isReachingBag = false;
    st.mode = 'weingart';
    st.facingLeft = oppCx < fCenterX;
    st.weingartGrab = {
      phase: 'buildup',
      targetId: nearestOpp.id,
      elapsed: 0,
      phaseDuration: WEINGART_BUILDUP_DURATION,
      facingLeft: oppCx < fCenterX,
      angle,
      startX: f.x,
      startY: f.y,
      impactX: oppCx,
      impactY: oppCy,
      hitApplied: false,
    };

    soundEngine.playKendoFocus();

    onCombatEvent({
      id: Math.random().toString(),
      timestamp: Date.now(),
      type: 'powerup',
      message: `🦷 ${f.name} is building up for a Weingart Pliers charge at ${nearestOpp.name}!`,
      actorId: f.id,
      targetId: nearestOpp.id,
      color: ORTHODONTIST_DEFAULT_DMG_COLOR,
    });
  }

  // Advance active Weingart Pliers Buildup -> Charge -> Hit or Miss Slowdown
  if (st.weingartGrab) {
    const wg = st.weingartGrab;
    wg.elapsed += dt;

    if (wg.phase === 'buildup') {
      if (isExternallyControlled) {
        st.weingartGrab = null;
        st.weingartCooldown = 1.6;
        st.mode = st.probe ? 'probe' : 'idle';
      } else {
        // Plant feet and slow movement cleanly while building energy
        f.vx *= Math.pow(0.74, dt * 60);
        f.vy *= Math.pow(0.74, dt * 60);

        // Track target up until just before launch so fast dodging can juke the charge
        const trackedTarget =
          aliveFighters.find((v) => v.id === wg.targetId && v.isAlive) || nearestOpp;
        if (trackedTarget && wg.elapsed < WEINGART_AIM_LOCK_TIME) {
          const tx = trackedTarget.x + trackedTarget.width / 2;
          const ty = trackedTarget.y + trackedTarget.height / 2;
          wg.angle = Math.atan2(ty - fCenterY, tx - fCenterX);
          wg.impactX = tx;
          wg.impactY = ty;
          if (Math.abs(tx - fCenterX) > 10) {
            wg.facingLeft = tx < fCenterX;
            st.facingLeft = wg.facingLeft;
          }
        }

        if (wg.elapsed >= wg.phaseDuration) {
          wg.phase = 'lunge';
          wg.elapsed = 0;
          wg.phaseDuration = WEINGART_CHARGE_DURATION;
          wg.startX = f.x;
          wg.startY = f.y;
          wg.hitApplied = false;

          soundEngine.playNetWhoosh();
          soundEngine.playKendoStrike(false);
        }
      }
    } else if (wg.phase === 'lunge') {
      if (!wg.hitApplied) {
        // High-speed committed charge along locked angle
        const stepX = Math.cos(wg.angle) * WEINGART_CHARGE_SPEED * dt;
        const stepY = Math.sin(wg.angle) * WEINGART_CHARGE_SPEED * dt;
        f.x = Math.max(0, Math.min(maxFighterX, f.x + stepX));
        f.y = Math.max(TOP_WALL_Y, Math.min(maxFighterY, f.y + stepY));
        f.vx = 0;
        f.vy = 0;

        // Check real collision against any opposing living fighter along the charging pliers
        const curCx = f.x + f.width / 2;
        const curCy = f.y + f.height / 2;
        const tipX = curCx + Math.cos(wg.angle) * (f.width * 0.44);
        const tipY = curCy + Math.sin(wg.angle) * (f.height * 0.28);

        let hitVictim: Fighter | null = null;
        for (const opp of aliveFighters) {
          if (opp.id === f.id || !opp.isAlive) continue;
          if (f.team && opp.team === f.team) continue;

          const pad = 12;
          const bodyOverlap =
            f.x - pad < opp.x + opp.width &&
            f.x + f.width + pad > opp.x &&
            f.y - pad < opp.y + opp.height &&
            f.y + f.height + pad > opp.y;

          const oppLeft = opp.x - 14;
          const oppRight = opp.x + opp.width + 14;
          const oppTop = opp.y - 14;
          const oppBottom = opp.y + opp.height + 14;
          const tipHit =
            tipX >= oppLeft && tipX <= oppRight && tipY >= oppTop && tipY <= oppBottom;

          if (bodyOverlap || tipHit) {
            hitVictim = opp;
            break;
          }
        }

        if (hitVictim) {
          wg.hitApplied = true;
          wg.targetId = hitVictim.id;
          wg.elapsed = 0;
          wg.phaseDuration = WEINGART_HIT_FOLLOW_DURATION;

          const victimCx = hitVictim.x + hitVictim.width / 2;
          const victimCy = hitVictim.y + hitVictim.height / 2;
          const hitX = (curCx + victimCx) / 2;
          const hitY = (curCy + victimCy) / 2;
          wg.impactX = victimCx;
          wg.impactY = victimCy;

          soundEngine.playProbeThrust();
          soundEngine.playWrenchSmack();
          soundEngine.playHit();

          hitVictim.x = Math.max(
            0,
            Math.min(Math.max(0, arenaW - hitVictim.width), hitVictim.x + Math.cos(wg.angle) * 26)
          );
          hitVictim.y = Math.max(
            TOP_WALL_Y,
            Math.min(
              Math.max(TOP_WALL_Y, arenaH - hitVictim.height),
              hitVictim.y + Math.sin(wg.angle) * 26
            )
          );

          applyFighterDamage(
            f,
            hitVictim,
            WEINGART_LUNGE_DAMAGE,
            Math.cos(wg.angle) * 5.8,
            Math.sin(wg.angle) * 5.8,
            hitX,
            hitY,
            `-${WEINGART_LUNGE_DAMAGE}`,
            ORTHODONTIST_DEFAULT_DMG_COLOR,
            true
          );

          if (particles) {
            for (let k = 0; k < 14; k++) {
              const spAng = wg.angle + (Math.random() - 0.5) * 1.4;
              const spSpd = 2.4 + Math.random() * 4.8;
              particles.push({
                x: hitX + (Math.random() - 0.5) * 10,
                y: hitY + (Math.random() - 0.5) * 10,
                vx: Math.cos(spAng) * spSpd,
                vy: Math.sin(spAng) * spSpd,
                color: k % 3 === 0 ? '#ffffff' : ORTHODONTIST_DEFAULT_DMG_COLOR,
                alpha: 1,
                size: 3.2 + Math.random() * 3.8,
                lifetime: 0.36,
                maxLifetime: 0.36,
                type: 'spark',
              });
            }
          }

          if (st.probe) {
            st.probe.thrustCooldown = Math.max(st.probe.thrustCooldown, 0.55);
          }

          if (!hitVictim.isAlive) {
            wg.phaseDuration = WEINGART_HIT_KO_DURATION;
          }

          onCombatEvent({
            id: Math.random().toString(),
            timestamp: Date.now(),
            type: 'powerup',
            message: `🦷 ${f.name} charged and crushed ${hitVictim.name} with his Weingart Pliers (-${WEINGART_LUNGE_DAMAGE} HP)!`,
            actorId: f.id,
            targetId: hitVictim.id,
            color: ORTHODONTIST_DEFAULT_DMG_COLOR,
          });
        } else if (wg.elapsed >= wg.phaseDuration) {
          // Missed the charge! Slow Orthodontist Guy down briefly as recovery penalty
          const missAngle = wg.angle;
          st.weingartGrab = null;
          st.weingartCooldown = WEINGART_COOLDOWN;
          st.missSlowTimer = WEINGART_MISS_SLOW_DURATION;
          st.mode = st.probe ? 'probe' : 'idle';
          f.vx = Math.cos(missAngle) * 1.45;
          f.vy = Math.sin(missAngle) * 1.45;

          if (particles) {
            const footX = f.x + f.width / 2;
            const footY = f.y + f.height * 0.88;
            for (let k = 0; k < 7; k++) {
              particles.push({
                x: footX + (Math.random() - 0.5) * 26,
                y: footY + (Math.random() - 0.5) * 10,
                vx: Math.cos(missAngle + Math.PI) * (0.8 + Math.random() * 1.6) + (Math.random() - 0.5),
                vy: -0.4 - Math.random() * 0.8,
                color: '#cbd5e1',
                alpha: 0.72,
                size: 4 + Math.random() * 3.5,
                lifetime: 0.45,
                maxLifetime: 0.45,
                type: 'smoke',
              });
            }
          }

          onCombatEvent({
            id: Math.random().toString(),
            timestamp: Date.now(),
            type: 'info',
            message: `🦷 ${f.name} missed his Weingart Pliers charge and slowed down!`,
            actorId: f.id,
            color: ORTHODONTIST_DEFAULT_DMG_COLOR,
          });
        }
      } else {
        // Brief follow-through settle after a successful hit
        f.vx *= Math.pow(0.8, dt * 60);
        f.vy *= Math.pow(0.8, dt * 60);

        if (wg.elapsed >= wg.phaseDuration) {
          const exitAngle = wg.angle;
          st.weingartGrab = null;
          st.weingartCooldown = WEINGART_COOLDOWN;
          st.mode = st.probe ? 'probe' : 'idle';
          f.vx = Math.cos(exitAngle) * 2.8;
          f.vy = Math.sin(exitAngle) * 2.8;
        }
      }
    }

    return {
      isProbeActive: Boolean(st.probe),
      isReachingBag: false,
      isWeingartActive: Boolean(st.weingartGrab),
      isMissSlowed: st.missSlowTimer > 0,
      hasWaitedVictoryPose,
    };
  }

  // Advance active Probe Mode timers (paused while Weingart Charge runs above)
  if (st.probe) {
    st.probe.elapsed += dt;
    if (st.probe.thrustCooldown > 0) {
      st.probe.thrustCooldown = Math.max(0, st.probe.thrustCooldown - dt);
    }
    if (st.probe.thrustActive) {
      st.probe.thrustElapsed += dt;
      if (st.probe.thrustElapsed >= st.probe.thrustDuration) {
        st.probe.thrustActive = false;
      }
    }
    if (st.probe.elapsed >= st.probe.duration && !st.probe.thrustActive) {
      st.probe = null;
      st.mode = 'idle';
      f.lastShotTime = 0;
      const hasAliveOpp = aliveFighters.some(
        (opp) => opp.id !== f.id && opp.isAlive && (f.team ? opp.team !== f.team : true)
      );
      if (hasAliveOpp) {
        soundEngine.playCuringLightEnd();
      }
    }
  }

  // Bag rummage lead-in before drawing Dental Probe
  const bagLeadTime =
    Math.round(Math.min(2.75, Math.max(0.45, f.fireRate * (1.75 / 2.75))) * 100) / 100;
  const isReachingBag =
    !st.probe &&
    !isFightOver &&
    !isExternallyControlled &&
    Boolean(nearestOpp) &&
    f.lastShotTime >= f.fireRate - bagLeadTime &&
    hasBagImg;

  st.isReachingBag = isReachingBag;
  if (isReachingBag) {
    if (!st.bagSoundPlayed) {
      st.bagSoundPlayed = true;
      const remainingBagTime = Math.max(0.35, f.fireRate - f.lastShotTime);
      soundEngine.playDentistBagSearch(remainingBagTime);
    }
    if (nearestOpp) {
      const dxBag = nearestOpp.x + nearestOpp.width / 2 - fCenterX;
      if (Math.abs(dxBag) > 20) {
        st.facingLeft = dxBag < 0;
      }
    }
  } else if (st.bagSoundPlayed) {
    st.bagSoundPlayed = false;
    soundEngine.stopDentistBagSearch();
  }

  // Enter Dental Probe Mode when fireRate cooldown completes
  if (!st.probe && !isExternallyControlled && nearestOpp && f.lastShotTime >= f.fireRate) {
    const targetX = nearestOpp.x + nearestOpp.width / 2;
    const targetY = nearestOpp.y + nearestOpp.height / 2;
    const angle = Math.atan2(targetY - fCenterY, targetX - fCenterX);
    f.lastShotTime = 0;
    st.isReachingBag = false;
    if (st.bagSoundPlayed) {
      st.bagSoundPlayed = false;
      soundEngine.stopDentistBagSearch();
    }
    soundEngine.playCuringLightStart();

    st.mode = 'probe';
    st.facingLeft = targetX < fCenterX;
    st.probe = {
      elapsed: 0,
      duration: 5.5,
      facingLeft: targetX < fCenterX,
      thrustCooldown: 0,
      thrustActive: false,
      thrustElapsed: 0,
      thrustDuration: 0.36,
      thrustAngle: angle,
      thrustTargetX: targetX,
      thrustTargetY: targetY,
    };
    onCombatEvent({
      id: Math.random().toString(),
      timestamp: Date.now(),
      type: 'powerup',
      message: `🦷 ${f.name} switched to Dental Probe Mode! Watch out for 146 DMG thrusts!`,
      actorId: f.id,
      color: ORTHODONTIST_DEFAULT_DMG_COLOR,
    });
  }

  // Execute active Dental Probe Mode melee thrust
  if (st.probe && nearestOpp && !isExternallyControlled) {
    const targetX = nearestOpp.x + nearestOpp.width / 2;
    const targetY = nearestOpp.y + nearestOpp.height / 2;
    if (!st.probe.thrustActive && Math.abs(targetX - fCenterX) > 20) {
      st.probe.facingLeft = targetX < fCenterX;
      st.facingLeft = st.probe.facingLeft;
    }

    const probeReach = Math.max(f.width, f.height) * 1.42;
    if (!st.probe.thrustActive && st.probe.thrustCooldown <= 0 && nearestOppDist <= probeReach) {
      const angle = Math.atan2(targetY - fCenterY, targetX - fCenterX);
      st.probe.thrustActive = true;
      st.probe.thrustElapsed = 0;
      st.probe.thrustDuration = 0.36;
      st.probe.thrustCooldown = 0.96;
      st.probe.thrustAngle = angle;
      st.probe.facingLeft = targetX < fCenterX;
      st.probe.thrustTargetX = targetX;
      st.probe.thrustTargetY = targetY;
      st.facingLeft = st.probe.facingLeft;

      soundEngine.playProbeThrust();
      soundEngine.playHit();

      nearestOpp.x = Math.max(
        0,
        Math.min(Math.max(0, arenaW - nearestOpp.width), nearestOpp.x + Math.cos(angle) * 20)
      );
      nearestOpp.y = Math.max(
        TOP_WALL_Y,
        Math.min(Math.max(TOP_WALL_Y, arenaH - nearestOpp.height), nearestOpp.y + Math.sin(angle) * 20)
      );

      const hitX = (fCenterX + targetX) / 2;
      const hitY = (fCenterY + targetY) / 2;
      const probeDmg = 146;

      applyFighterDamage(
        f,
        nearestOpp,
        probeDmg,
        Math.cos(angle) * 2.8,
        Math.sin(angle) * 2.8,
        hitX,
        hitY,
        `-${probeDmg}`,
        ORTHODONTIST_DEFAULT_DMG_COLOR,
        true
      );

      if (!nearestOpp.isAlive) {
        st.probe.thrustDuration = 0.85;
      }

      onCombatEvent({
        id: Math.random().toString(),
        timestamp: Date.now(),
        type: 'powerup',
        message: `🦷 ${f.name} thrust his dental probe at ${nearestOpp.name} (-${probeDmg} HP)!`,
        actorId: f.id,
        targetId: nearestOpp.id,
        color: ORTHODONTIST_DEFAULT_DMG_COLOR,
      });
    }
  }

  return {
    isProbeActive: Boolean(st.probe),
    isReachingBag: st.isReachingBag,
    isWeingartActive: Boolean(st.weingartGrab),
    isMissSlowed: st.missSlowTimer > 0,
    hasWaitedVictoryPose,
  };
}

export function drawOrthodontistWorldEffects(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  st: OrthodontistGuyState,
  isFightOver: boolean
) {
  if (!f.isAlive || f.isTagReserve) return;

  // Draw Weingart Pliers Charge Buildup & Dash/Impact Effects
  const wg = st.weingartGrab;
  if (wg) {
    const tp = Math.min(1, wg.elapsed / Math.max(0.01, wg.phaseDuration));
    if (wg.phase === 'lunge') {
      const handX = wg.facingLeft ? f.x - f.width * 0.28 : f.x + f.width * 1.28;
      const handY = f.y + f.height * 0.34;
      const isElimLinger = wg.hitApplied && wg.phaseDuration > 0.6;
      const alpha = isElimLinger
        ? Math.max(0.18, 1 - tp * 0.82)
        : wg.hitApplied
        ? 1 - tp * 0.8
        : 0.92;
      const reach = wg.hitApplied ? 96 : 68;
      const tipX = handX + Math.cos(wg.angle) * reach;
      const tipY = handY + Math.sin(wg.angle) * reach;
      const perpX = -Math.sin(wg.angle);
      const perpY = Math.cos(wg.angle);

      ctx.save();
      const grad = ctx.createLinearGradient(handX, handY, tipX, tipY);
      grad.addColorStop(0, 'rgba(255, 184, 0, 0)');
      grad.addColorStop(0.45, `rgba(255, 184, 0, ${0.88 * alpha})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${0.98 * alpha})`);

      ctx.beginPath();
      ctx.moveTo(handX + perpX * 7.5, handY + perpY * 7.5);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(handX - perpX * 7.5, handY - perpY * 7.5);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.shadowColor = ORTHODONTIST_DEFAULT_DMG_COLOR;
      ctx.shadowBlur = 18;
      ctx.fill();

      if (wg.hitApplied) {
        const ringRadius = 18 + tp * 48;
        const ringAlpha = (1 - tp) * 0.9;
        if (ringAlpha > 0.02) {
          ctx.beginPath();
          ctx.arc(wg.impactX, wg.impactY, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 184, 0, ${ringAlpha})`;
          ctx.lineWidth = 3.5 * (1 - tp) + 1;
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    return;
  }

  if (isFightOver) return;

  // Draw Dental Probe Thrust Streak
  if (st.probe && st.probe.thrustActive) {
    const pState = st.probe;
    const tp = Math.min(1, pState.thrustElapsed / pState.thrustDuration);
    const alpha = 1 - tp * 0.75;
    const handX = pState.facingLeft ? f.x - f.width * 0.36 : f.x + f.width * 1.36;
    const handY = f.y + f.height * 0.34;
    const reach = 82 * Math.sin(Math.min(1, tp / 0.45) * Math.PI * 0.5);
    const tipX = handX + Math.cos(pState.thrustAngle) * reach;
    const tipY = handY + Math.sin(pState.thrustAngle) * reach;
    const perpX = -Math.sin(pState.thrustAngle);
    const perpY = Math.cos(pState.thrustAngle);

    ctx.save();
    const thrustGrad = ctx.createLinearGradient(handX, handY, tipX, tipY);
    thrustGrad.addColorStop(0, `rgba(255, 184, 0, 0)`);
    thrustGrad.addColorStop(0.55, `rgba(254, 240, 138, ${0.88 * alpha})`);
    thrustGrad.addColorStop(1, `rgba(255, 255, 255, ${0.98 * alpha})`);

    ctx.beginPath();
    ctx.moveTo(handX + perpX * 3.8, handY + perpY * 3.8);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(handX - perpX * 3.8, handY - perpY * 3.8);
    ctx.closePath();
    ctx.fillStyle = thrustGrad;
    ctx.shadowColor = '#FFB800';
    ctx.shadowBlur = 14;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tipX, tipY, 5.2 * alpha, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fill();
    ctx.restore();
  }
}
