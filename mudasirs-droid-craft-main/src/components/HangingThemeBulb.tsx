import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  unlockThemeAudio,
  playWirePayoutTick,
  updateWireRetractSound,
  stopWireRetractSound,
} from "@/lib/themeSound";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface HangingThemeBulbProps {
  isDark: boolean;
  onToggle: (origin?: { x: number; y: number }) => void;
  navRef: React.RefObject<HTMLElement | null>;
  wrapAnchorRef: React.RefObject<HTMLDivElement | null>;
  syncRef?: React.MutableRefObject<(() => void) | null>;
}

const ANCHOR_Y = 5;
const REST_SLACK = 10; // Neat, subtle natural curve at rest (never droops over the bulb stem!)
const TAUT_ZONE = 8; // Smooth transition window from loose curve to taut line
const SLACK_HOLD_SECONDS = 1.0; // Hold loose wire hanging ~1s before motorized reel-up
const PULL_THRESHOLD = 32; // Downward stretch needed to arm pull-to-toggle on release
const MAX_STRETCH = 76; // Elastic stretch limit

/**
 * Single continuous connected cable wrapped once around the top navigation pill:
 *   Segment 0+1 (one smooth catenary curve): Ceiling canopy -> bottom of wrap
 *               Rendered crisp outside the pill (mask) & softly frosted behind the pill (clipPath).
 *               Stays visibly loose & smoothly curved until navbar closes past threshold or bulb is pulled.
 *   Segment 2   (front/crisp):   ONE upright wrap hugging up across the front of the top bar.
 *   Segment 3   (behind glass):  Top of wrap straight down behind glass to bottom exit.
 *   Segment 4   (front/crisp):   Bottom exit -> short hanging Edison bulb (2D spring-pendulum).
 */
export function HangingThemeBulb({
  isDark,
  onToggle,
  navRef,
  wrapAnchorRef,
  syncRef,
}: HangingThemeBulbProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canopyGroupRef = useRef<SVGGElement | null>(null);
  const pillClipRectRef = useRef<SVGRectElement | null>(null);
  const pillMaskRectRef = useRef<SVGRectElement | null>(null);

  const seg0OutsideRef = useRef<SVGPathElement | null>(null);
  const seg1BehindRef = useRef<SVGPathElement | null>(null);
  const seg2FrontWrapRef = useRef<SVGPathElement | null>(null);
  const seg3BehindRef = useRef<SVGPathElement | null>(null);
  const seg4TailRef = useRef<SVGPathElement | null>(null);

  const bulbGroupRef = useRef<HTMLDivElement | null>(null);

  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  const [isDragging, setIsDragging] = useState(false);
  const [isPullArmed, setIsPullArmed] = useState(false);

  const getTailRestLen = () =>
    typeof window !== "undefined" && window.innerWidth < 768 ? 30 : 40;

  const stateRef = useRef({
    initialized: false,
    anchorX: 0,
    wrapX: 0,
    prevWrapX: 0,
    navLeft: 16,
    navRight: 360,
    navTop: 16,
    navBottom: 74,
    // Unified conserved cable length: totalCableLen = upperLen + currentTailLen
    totalCableLen: 120,
    baseRestUpperLen: 96,
    slackHoldElapsed: 0,
    retracting: false,
    retractInitialSlack: 0,
    retractElapsed: 0,
    payoutAccum: 0,
    // Dynamic catenary belly control-point physics (silky smooth U-curve, zero Verlet zig-zag!)
    midX: 0,
    midY: 40,
    midVx: 0,
    midVy: 0,
    // Dynamic wrap slide, tilt, joint droop & tension response (spring-damped so the joint feels loose & alive)
    wrapShiftX: 0,
    wrapShiftVx: 0,
    wrapTiltX: -5.5, // Subtle natural "\" resting slant (clearly separates front wrap from behind-glass wire) + dynamic on movement
    wrapTiltVx: 0,
    jointDipY: 1.5, // Dynamic spring-damped vertical droop of the bottom wrap joint below navBottom
    jointDipVy: 0,
    wrapTension: 0,
    // Lower hanging bulb pendulum state (relative to Segment 4 bottom exit)
    tailRestLen: 40,
    bx: 0,
    by: 40,
    bvx: 0,
    bvy: 0,
    // Drag interaction state
    dragging: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    dragStartX: 0,
    dragStartY: 0,
    maxDragDist: 0,
    // Loop state
    rafId: null as number | null,
    lastTime: 0,
  });

  const measureGeometry = () => {
    const navEl = navRef.current;
    const anchorEl = wrapAnchorRef.current;
    if (!navEl || !anchorEl || typeof window === "undefined") return null;

    const navRect = navEl.getBoundingClientRect();
    const wrapRect = anchorEl.getBoundingClientRect();
    const wrapX = wrapRect.left + wrapRect.width / 2;
    const navTop = navEl.offsetTop || 16;
    const navBottom = navTop + navEl.offsetHeight;
    const navLeft = navRect.left;
    const navRight = navRect.right;

    let anchorX = wrapX;
    if (window.innerWidth >= 768) {
      const availableWidth = Math.min(1152, window.innerWidth - 32);
      const expandedNavRight = window.innerWidth / 2 + availableWidth / 2;
      anchorX = expandedNavRight - 20 - wrapRect.width / 2;
    }

    return { anchorX, wrapX, navLeft, navRight, navTop, navBottom };
  };

  /**
   * Computes the resting physical catenary belly control point between
   * ceiling canopy (ax, ay) and bottom of wrap (bx, by) for cable length L.
   * Forms one clean, silky, gravity-driven hanging curve when L > D, and
   * smoothly flattens to the exact straight line as L -> D.
   */
  const computeCatenaryTarget = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    L: number
  ) => {
    const dx = bx - ax;
    const dy = by - ay;
    const D = Math.hypot(dx, dy) || 1;
    const chordMidX = (ax + bx) * 0.5;
    const chordMidY = (ay + by) * 0.5;

    if (L <= D + 0.5) {
      return { tx: chordMidX, ty: chordMidY };
    }

    // Real catenary sag depth:
    // - At rest (excess <= REST_SLACK): compact, subtle curve that never droops over the bulb stem.
    // - When extra wire is paid out (after navbar expands or bulb drag releases): drops realistically
    //   proportional to the full stretched wire length (accounting for Bezier control-point factor ~2x),
    //   hangs loose for ~1s, and then reels smoothly back up!
    const excess = Math.max(0, L - D);
    const extraLoose = Math.max(0, excess - REST_SLACK);
    const verticality = Math.max(0, 1 - Math.abs(dx) / 90);

    // Neat resting curve + full realistic droop for extra paid-out wire
    const restBow = Math.min(10, Math.min(excess, REST_SLACK) * 0.65 * verticality);
    const extraBow = Math.min(42, extraLoose * 0.45 * verticality);
    const sideBow = restBow + extraBow;

    const restDrop = Math.min(excess, REST_SLACK) * 0.6;
    const extraDrop = extraLoose * 1.45; // Bezier midpoint peaks at ~0.5x control offset, so 1.45x gives true ~0.72x loop depth
    const dropY = restDrop + extraDrop;

    return {
      tx: chordMidX + sideBow,
      ty: chordMidY + dropY,
    };
  };

  const renderDom = () => {
    const s = stateRef.current;
    if (!s.initialized) return;

    const navH = Math.max(40, s.navBottom - s.navTop);
    const navW = Math.max(100, s.navRight - s.navLeft);
    const pillR = navH / 2;

    const wx = s.wrapX + s.wrapShiftX;
    const frontBottomX = wx + 1.8; // Bottom of front wrap
    // Dynamic physics-driven tilt: settles to subtle "\" at rest, auto-adjusts on collapse/expand & bulb drag
    const frontTopX = frontBottomX + s.wrapTiltX;
    const turnY = s.navBottom + s.jointDipY;

    // 0. Sync exact pill silhouette to both clipPath (inside-pill frosted) and mask (outside-pill crisp)
    const syncPillRect = (rect: SVGRectElement | null) => {
      if (!rect) return;
      rect.setAttribute("x", s.navLeft.toFixed(2));
      rect.setAttribute("y", s.navTop.toFixed(2));
      rect.setAttribute("width", navW.toFixed(2));
      rect.setAttribute("height", navH.toFixed(2));
      rect.setAttribute("rx", pillR.toFixed(2));
      rect.setAttribute("ry", pillR.toFixed(2));
    };
    syncPillRect(pillClipRectRef.current);
    syncPillRect(pillMaskRectRef.current);

    // 1. Ceiling canopy
    if (canopyGroupRef.current) {
      canopyGroupRef.current.setAttribute("transform", `translate(${s.anchorX.toFixed(2)}, 0)`);
    }

    // 2. Segments 0 + 1: pure smooth quadratic catenary directly into (frontBottomX, turnY) — zero artificial shelf/squiggle!
    const dUpperFull = `M ${s.anchorX.toFixed(2)} ${ANCHOR_Y.toFixed(2)} Q ${s.midX.toFixed(2)} ${s.midY.toFixed(2)} ${frontBottomX.toFixed(2)} ${turnY.toFixed(2)}`;
    if (seg0OutsideRef.current) seg0OutsideRef.current.setAttribute("d", dUpperFull);
    if (seg1BehindRef.current) seg1BehindRef.current.setAttribute("d", dUpperFull);

    // 3. Segment 2 (crisp, UPFRONT on the pill): matches the incoming quadratic tangent smoothly when arriving
    //    from a loose loop below, and wraps cleanly up across the front of the top bar to (frontTopX, navTop)
    if (seg2FrontWrapRef.current) {
      const inDx = frontBottomX - s.midX;
      const inDy = turnY - s.midY;
      const inLen = Math.hypot(inDx, inDy) || 1;
      // When the loose loop approaches from below (inDy < 0), align control point 1 directly with its upward tangent
      // for true G1 smoothness; when approaching from above/right (taut), curve smoothly upward around the bottom rim
      const fromBelow = Math.max(0, Math.min(1, -inDy / 24));
      const handleLen = 16;
      const ux = (inDx / inLen) * handleLen;
      const uy = (inDy / inLen) * handleLen;
      const c1x = frontBottomX + ux * fromBelow + (frontTopX - frontBottomX) * 0.25 * (1 - fromBelow);
      const c1y = turnY + uy * fromBelow - navH * 0.34 * (1 - fromBelow);

      const bow = 1.1 - s.wrapTension * 0.6;
      const c2x = frontTopX - bow;
      const c2y = s.navTop + navH * 0.32;

      const dFrontWrap = `M ${frontBottomX.toFixed(2)} ${turnY.toFixed(2)} C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${frontTopX.toFixed(2)} ${(s.navTop - 0.6).toFixed(2)}`;
      seg2FrontWrapRef.current.setAttribute("d", dFrontWrap);
    }

    // 4 & 5. Segments 3 + 4: ONE continuous un-nailed cord from top of wrap (frontTopX, navTop) directly
    //        to the Edison bulb! Rendered softly frosted behind the pill (Segment 3 via clipPath) and
    //        crisp outside the pill (Segment 4 via mask) — zero kink/nail at the bottom rim!
    const bulbScreenX = frontTopX + s.bx;
    const bulbScreenY = s.navBottom + s.by;
    const tailDist = Math.hypot(s.bx, s.by);
    const tailTautness = Math.max(0, Math.min(1, (tailDist - s.tailRestLen) / 20));
    const sagScale = 1 - tailTautness * 0.88;
    const tailMidX =
      (frontTopX + bulbScreenX) * 0.5 -
      Math.max(-14, Math.min(14, s.bvx * 0.018)) * sagScale;
    const tailMidY =
      (s.navTop + bulbScreenY) * 0.5 +
      Math.min(7, Math.abs(s.bx) * 0.06) * sagScale;

    const dTailFull = `M ${frontTopX.toFixed(2)} ${(s.navTop - 0.6).toFixed(2)} Q ${tailMidX.toFixed(2)} ${tailMidY.toFixed(2)} ${bulbScreenX.toFixed(2)} ${bulbScreenY.toFixed(2)}`;
    if (seg3BehindRef.current) seg3BehindRef.current.setAttribute("d", dTailFull);
    if (seg4TailRef.current) seg4TailRef.current.setAttribute("d", dTailFull);

    // 6. Interactive Edison bulb position & natural pendulum tilt (aligned to full cord from top of wrap)
    if (bulbGroupRef.current) {
      const fullDx = bulbScreenX - frontTopX;
      const fullDy = Math.max(24, bulbScreenY - s.navTop);
      const angleDeg = (-Math.atan2(fullDx, fullDy) * 180) / Math.PI;
      bulbGroupRef.current.style.transform = `translate3d(${bulbScreenX.toFixed(2)}px, ${bulbScreenY.toFixed(2)}px, 0) translate(-50%, -6px) rotate(${angleDeg.toFixed(2)}deg)`;
    }
  };

  const getBulbScreenCenter = () => {
    const el = bulbGroupRef.current;
    if (!el) return undefined;
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height * 0.62,
    };
  };

  const ensurePhysicsRunning = () => {
    const s = stateRef.current;
    if (s.rafId !== null) return;
    s.lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.025, Math.max(0.004, (now - s.lastTime) / 1000));
      s.lastTime = now;

      // 1. Lower bulb 2D spring-pendulum physics
      if (!s.dragging) {
        const restLen = s.tailRestLen;
        const dist = Math.hypot(s.bx, s.by) || 1;
        const stretch = dist - restLen;

        const kRadial = stretch > 0 ? 125 : 90;
        const fxRadial = -(s.bx / dist) * stretch * kRadial;
        const fyRadial = -(s.by / dist) * stretch * kRadial;

        const bulbGravity = 520;
        const fxPendulum = -(s.bx / Math.max(restLen, dist)) * bulbGravity;
        const fyRestore = -(s.by - restLen) * 28;

        const ax = fxRadial + fxPendulum - s.bvx * 3.4;
        const ay = fyRadial + fyRestore - s.bvy * 5.0;

        s.bvx += ax * dt;
        s.bvy += ay * dt;
        s.bx += s.bvx * dt;
        s.by += s.bvy * dt;

        const minY = Math.min(12, restLen * 0.55);
        if (s.by < minY) {
          s.by = minY;
          if (s.bvy < 0) s.bvy *= -0.25;
        }
      }

      const currentTailLen = Math.hypot(s.bx, s.by);
      const frontX = s.wrapX + s.wrapShiftX + 1.8;
      const straightUpperDist = Math.hypot(frontX - s.anchorX, s.navBottom - ANCHOR_Y);

      // 2. ONE CONSERVED CABLE SYSTEM (totalCableLen = upperLen + currentTailLen)
      const minRequiredTotal = straightUpperDist + currentTailLen;
      if (s.totalCableLen < minRequiredTotal) {
        const deltaPaidOut = minRequiredTotal - s.totalCableLen;
        s.totalCableLen = minRequiredTotal;
        if (s.retracting) {
          s.retracting = false;
          stopWireRetractSound(false);
        }
        s.slackHoldElapsed = 0;
        s.payoutAccum += deltaPaidOut;
        if (s.payoutAccum >= 8) {
          const extraNow = Math.max(0, s.totalCableLen - (s.baseRestUpperLen + s.tailRestLen));
          playWirePayoutTick(deltaPaidOut / dt, extraNow / 140);
          s.payoutAccum = 0;
        }
      }

      let liveUpperLen = Math.max(straightUpperDist, s.totalCableLen - currentTailLen);
      const targetRestUpper = Math.max(straightUpperDist, s.baseRestUpperLen);
      const targetRestTotal = targetRestUpper + s.tailRestLen;
      const excessSlack = liveUpperLen - targetRestUpper;

      // 3. Coupled wrap tension & spring-damped slide along the bar (feels loose & alive, not nailed!)
      const upperSlack = Math.max(0, liveUpperLen - straightUpperDist);
      const upperPullTaut = Math.max(0, Math.min(1, 1 - upperSlack / TAUT_ZONE));
      const bulbPullTaut = Math.max(0, Math.min(1, (currentTailLen - s.tailRestLen) / 24));
      const targetTension = Math.max(upperPullTaut, bulbPullTaut);
      s.wrapTension += (targetTension - s.wrapTension) * Math.min(1, dt * 18);

      const upperDirX =
        straightUpperDist > 1 ? (s.anchorX - frontX) / straightUpperDist : 0;
      const bulbDirX = currentTailLen > 1 ? s.bx / currentTailLen : 0;
      const targetShiftX = Math.max(
        -8,
        Math.min(10, upperDirX * upperPullTaut * 8.5 + bulbDirX * bulbPullTaut * 4.5)
      );
      const wrapAx = (targetShiftX - s.wrapShiftX) * 70 - s.wrapShiftVx * 9.0;
      s.wrapShiftVx += wrapAx * dt;
      s.wrapShiftX += s.wrapShiftVx * dt;

      // Dynamic wrap tilt: settles to a subtle "\" slant (-5.5px) at rest to clearly separate front & behind lines,
      // and shifts dynamically with upper cord pull, navbar collapse/expand inertia, and bulb swing/drag
      const targetTiltX = Math.max(
        -14,
        Math.min(8, -5.5 - upperDirX * upperPullTaut * 7.5 + bulbDirX * (0.4 + bulbPullTaut * 0.6) * 9.5)
      );
      const tiltAx = (targetTiltX - s.wrapTiltX) * 65 - s.wrapTiltVx * 8.2;
      s.wrapTiltVx += tiltAx * dt;
      s.wrapTiltX += s.wrapTiltVx * dt;

      // Dynamic spring physics for the bottom wrap joint droop:
      // Hugs cleanly ON the bottom rim at rest & when taut; dips subtly (up to 4px) only when extra slack releases
      const targetDipY = Math.max(
        0,
        Math.min(4.5, (1 - targetTension) * 1.2 + Math.min(3.3, Math.max(0, excessSlack) * 0.08))
      );
      const dipAx = (targetDipY - s.jointDipY) * 78 - s.jointDipVy * 9.0;
      s.jointDipVy += dipAx * dt;
      s.jointDipY += s.jointDipVy * dt;

      // 4. Motorized ceiling retractor (~1s hold while loose loop hangs, then reels dynamically:
      //    short wires -> calm & unhurried; long wires -> slow torque start, accelerates briskly, eases down)
      if (!s.dragging && excessSlack > 1.5) {
        if (!s.retracting) {
          s.slackHoldElapsed += dt;
          if (s.slackHoldElapsed >= SLACK_HOLD_SECONDS) {
            s.retracting = true;
            s.retractInitialSlack = excessSlack;
            s.retractElapsed = 0;
          }
        }
        if (s.retracting) {
          s.retractElapsed += dt;
          const lengthFactor = Math.max(0, Math.min(1, (s.retractInitialSlack - 14) / 100));
          // Long wire ramps smoothly from slow start (0.38x) to full brisk pull (1.0x) over 0.28s;
          // short wire stays calm and steady (unhurried low speed)
          const startRamp = 0.38 + 0.62 * Math.min(1, s.retractElapsed / (0.18 + lengthFactor * 0.16));
          const maxCruise = 58 + lengthFactor * 165;
          const rawSpeed = Math.min(maxCruise, Math.max(36, excessSlack * (1.75 + lengthFactor * 1.15)));
          const reelSpeed = rawSpeed * startRamp;

          s.totalCableLen = Math.max(targetRestTotal, s.totalCableLen - reelSpeed * dt);
          liveUpperLen = Math.max(straightUpperDist, s.totalCableLen - currentTailLen);
          updateWireRetractSound(reelSpeed, Math.max(0, liveUpperLen - targetRestUpper), s.retractInitialSlack);

          if (s.totalCableLen <= targetRestTotal + 0.35) {
            s.totalCableLen = targetRestTotal;
            s.retracting = false;
            s.slackHoldElapsed = 0;
            stopWireRetractSound(true);
          }
        }
      } else if (!s.dragging) {
        if (s.retracting) {
          stopWireRetractSound(false);
        }
        s.retracting = false;
        s.slackHoldElapsed = 0;
      }

      // 5. Silky spring-damped catenary belly physics (natural swing + smooth pull-taut, zero crinkles!)
      const { tx, ty } = computeCatenaryTarget(
        s.anchorX,
        ANCHOR_Y,
        frontX,
        s.navBottom,
        liveUpperLen
      );
      // Higher stiffness when taut so it snaps straight cleanly; softer when loose so it swings naturally
      const kMid = 58 + upperPullTaut * 180;
      const dampMid = 6.8 + upperPullTaut * 10;
      const midAx = (tx - s.midX) * kMid - s.midVx * dampMid;
      const midAy = (ty - s.midY) * kMid - s.midVy * dampMid;
      s.midVx += midAx * dt;
      s.midVy += midAy * dt;
      s.midX += s.midVx * dt;
      s.midY += s.midVy * dt;

      renderDom();

      const bulbSettled =
        !s.dragging &&
        Math.abs(s.bx) < 0.12 &&
        Math.abs(s.by - s.tailRestLen) < 0.12 &&
        Math.abs(s.bvx) < 0.5 &&
        Math.abs(s.bvy) < 0.5;

      const ropeSettled =
        !s.dragging &&
        !s.retracting &&
        liveUpperLen <= targetRestUpper + 1.5 &&
        Math.abs(s.midX - tx) < 0.15 &&
        Math.abs(s.midY - ty) < 0.15 &&
        Math.hypot(s.midVx, s.midVy) < 0.6 &&
        Math.abs(s.wrapShiftX - targetShiftX) < 0.05 &&
        Math.abs(s.wrapTiltX - targetTiltX) < 0.05 &&
        Math.abs(s.wrapTiltVx) < 0.5 &&
        Math.abs(s.jointDipY - targetDipY) < 0.05 &&
        Math.abs(s.jointDipVy) < 0.5;

      if (bulbSettled && ropeSettled) {
        s.bx = 0;
        s.by = s.tailRestLen;
        s.bvx = 0;
        s.bvy = 0;
        s.midX = tx;
        s.midY = ty;
        s.midVx = 0;
        s.midVy = 0;
        renderDom();
        s.rafId = null;
        return;
      }

      s.rafId = requestAnimationFrame(step);
    };

    s.rafId = requestAnimationFrame(step);
  };

  // Sync live navbar position (called synchronously on every desktop collapse/expand frame & resize)
  const syncFromNavbar = () => {
    const geom = measureGeometry();
    if (!geom) return;
    const s = stateRef.current;

    const nextTailRest = getTailRestLen();
    if (s.tailRestLen !== nextTailRest) {
      const diff = nextTailRest - s.tailRestLen;
      s.tailRestLen = nextTailRest;
      s.totalCableLen += diff;
      if (!s.dragging && s.rafId === null) {
        s.by = nextTailRest;
      }
    }

    const prevWrapX = s.wrapX;
    s.anchorX = geom.anchorX;
    s.wrapX = geom.wrapX;
    s.navLeft = geom.navLeft;
    s.navRight = geom.navRight;
    s.navTop = geom.navTop;
    s.navBottom = geom.navBottom;

    const verticalSpan = Math.max(40, s.navBottom - ANCHOR_Y);
    s.baseRestUpperLen = verticalSpan + REST_SLACK;

    const frontX = s.wrapX + s.wrapShiftX + 1.8;
    const straightUpperDist = Math.hypot(frontX - s.anchorX, s.navBottom - ANCHOR_Y);

    if (!s.initialized) {
      s.initialized = true;
      s.prevWrapX = s.wrapX;
      s.by = s.tailRestLen;
      const initialUpper = Math.max(straightUpperDist, s.baseRestUpperLen);
      s.totalCableLen = initialUpper + s.tailRestLen;
      const { tx, ty } = computeCatenaryTarget(
        s.anchorX,
        ANCHOR_Y,
        frontX,
        s.navBottom,
        initialUpper
      );
      s.midX = tx;
      s.midY = ty;
      renderDom();
      if (rootRef.current) {
        rootRef.current.style.opacity = "1";
      }
      return;
    }

    const deltaWrapX = s.wrapX - prevWrapX;
    s.prevWrapX = s.wrapX;

    const currentTailLen = Math.hypot(s.bx, s.by);
    const minTotal = straightUpperDist + currentTailLen;

    if (minTotal > s.totalCableLen) {
      const pullDelta = minTotal - s.totalCableLen;
      s.totalCableLen = minTotal;
      if (s.retracting) {
        s.retracting = false;
        stopWireRetractSound(false);
      }
      s.slackHoldElapsed = 0;
      s.payoutAccum += pullDelta;
      if (s.payoutAccum >= 9) {
        const extraNow = Math.max(0, s.totalCableLen - (s.baseRestUpperLen + s.tailRestLen));
        playWirePayoutTick(pullDelta * 60, extraNow / 160);
        s.payoutAccum = 0;
      }
      if (!s.dragging) {
        s.bvy -= Math.min(28, pullDelta * 3.2);
      }
    } else if (
      Math.abs(deltaWrapX) > 0.35 &&
      s.totalCableLen - currentTailLen > Math.max(straightUpperDist, s.baseRestUpperLen) + 6
    ) {
      if (s.retracting) {
        stopWireRetractSound(false);
      }
      s.retracting = false;
      s.slackHoldElapsed = 0;
    }

    if (Math.abs(deltaWrapX) > 0.2 && !s.dragging) {
      s.bvx -= deltaWrapX * 1.2;
      // Give the loose upper curve, wrap slide, and wrap tilt gentle lateral inertia as the navbar slides
      s.midVx -= deltaWrapX * 0.85;
      s.wrapShiftVx -= deltaWrapX * 0.45;
      s.wrapTiltVx -= deltaWrapX * 0.55;
    }

    renderDom();
    if (
      Math.abs(deltaWrapX) > 0.1 ||
      s.totalCableLen - currentTailLen > Math.max(straightUpperDist, s.baseRestUpperLen) + 1.5
    ) {
      ensurePhysicsRunning();
    }
  };

  useIsomorphicLayoutEffect(() => {
    if (syncRef) {
      syncRef.current = syncFromNavbar;
    }

    syncFromNavbar();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      stateRef.current.bvx = 38;
      ensurePhysicsRunning();
    }

    const onResize = () => syncFromNavbar();
    const onFirstUserGesture = () => {
      unlockThemeAudio();
    };
    const onGlobalPointerEnd = (ev: PointerEvent) => {
      const s = stateRef.current;
      if (s.dragging && (s.pointerId === -1 || ev.pointerId === s.pointerId)) {
        completeActiveDrag(true);
      }
    };
    const onWindowBlur = () => {
      if (stateRef.current.dragging) {
        completeActiveDrag(false);
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("click", onFirstUserGesture, { passive: true, once: true });
    window.addEventListener("keydown", onFirstUserGesture, { passive: true, once: true });
    window.addEventListener("pointerup", onGlobalPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onGlobalPointerEnd, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    window.visualViewport?.addEventListener("resize", onResize);

    const resizeObserver =
      typeof ResizeObserver !== "undefined" && navRef.current
        ? new ResizeObserver(() => syncFromNavbar())
        : null;
    if (resizeObserver && navRef.current) {
      resizeObserver.observe(navRef.current);
    }

    return () => {
      if (syncRef) {
        syncRef.current = null;
      }
      stopWireRetractSound(false);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("click", onFirstUserGesture);
      window.removeEventListener("keydown", onFirstUserGesture);
      window.removeEventListener("pointerup", onGlobalPointerEnd);
      window.removeEventListener("pointercancel", onGlobalPointerEnd);
      window.removeEventListener("blur", onWindowBlur);
      window.visualViewport?.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      if (stateRef.current.rafId !== null) {
        cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = null;
      }
    };
  }, []);

  const completeActiveDrag = (allowToggle: boolean) => {
    const s = stateRef.current;
    if (!s.dragging) return;

    const activePid = s.pointerId;
    const currentTailLen = Math.hypot(s.bx, s.by);
    const stretch = currentTailLen - s.tailRestLen;
    const isClick = s.maxDragDist < 7;
    const isPulledPastThreshold = stretch >= PULL_THRESHOLD;

    s.dragging = false;
    s.pointerId = -1;
    setIsDragging(false);
    setIsPullArmed(false);

    const el = bulbGroupRef.current;
    if (el && activePid !== -1) {
      try {
        if (el.hasPointerCapture(activePid)) {
          el.releasePointerCapture(activePid);
        }
      } catch {
        // Ignore if capture was already released by browser
      }
    }

    if (stretch > 6) {
      s.slackHoldElapsed = 0;
      s.retracting = false;
      // Organic downward & outward release kick to the loose hanging loop & bottom wrap joint
      s.midVy += Math.min(220, stretch * 3.5);
      s.midVx += s.bx >= 0 ? -45 : 45;
      s.jointDipVy += Math.min(55, stretch * 0.9);
    }

    unlockThemeAudio();

    if (allowToggle) {
      if (isClick) {
        s.bvy = 185;
        s.bvx = isDark ? 55 : -55;
        onToggleRef.current(getBulbScreenCenter());
      } else if (isPulledPastThreshold) {
        onToggleRef.current(getBulbScreenCenter());
      }
    }

    ensurePhysicsRunning();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    unlockThemeAudio();

    const s = stateRef.current;
    s.dragging = true;
    s.pointerId = e.pointerId;
    s.startClientX = e.clientX;
    s.startClientY = e.clientY;
    s.dragStartX = s.bx;
    s.dragStartY = s.by;
    s.maxDragDist = 0;
    if (s.retracting) {
      stopWireRetractSound(false);
    }
    s.retracting = false;
    s.slackHoldElapsed = 0;
    s.payoutAccum = 0;
    s.bvx = 0;
    s.bvy = 0;

    setIsDragging(true);
    setIsPullArmed(false);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback handled by window pointerup/pointercancel listeners
    }
    ensurePhysicsRunning();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging || e.pointerId !== s.pointerId) return;

    // Safety guard: if mouse button was released outside window without pointerup, unstick immediately
    if (e.pointerType === "mouse" && e.buttons === 0) {
      completeActiveDrag(false);
      return;
    }

    const dx = e.clientX - s.startClientX;
    const dy = e.clientY - s.startClientY;
    s.maxDragDist = Math.max(s.maxDragDist, Math.hypot(dx, dy));

    const prevX = s.bx;
    const prevY = s.by;

    let nextX = s.dragStartX + dx;
    let nextY = s.dragStartY + dy;

    const rawDist = Math.hypot(nextX, nextY);
    const maxLen = s.tailRestLen + MAX_STRETCH;
    if (rawDist > maxLen) {
      const dampedLen = maxLen + (rawDist - maxLen) * 0.18;
      const scale = dampedLen / rawDist;
      nextX *= scale;
      nextY *= scale;
    }
    nextX = Math.max(-88, Math.min(82, nextX));
    nextY = Math.max(12, Math.min(s.tailRestLen + MAX_STRETCH + 14, nextY));

    s.bvx = (nextX - prevX) * 40;
    s.bvy = (nextY - prevY) * 40;
    s.bx = nextX;
    s.by = nextY;

    const stretch = Math.hypot(s.bx, s.by) - s.tailRestLen;
    setIsPullArmed(stretch >= PULL_THRESHOLD);
    renderDom();
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging || e.pointerId !== s.pointerId) return;
    completeActiveDrag(e.type !== "pointercancel");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      unlockThemeAudio();
      stateRef.current.bvy = 185;
      stateRef.current.bvx = isDark ? 55 : -55;
      ensurePhysicsRunning();
      onToggleRef.current(getBulbScreenCenter());
    }
  };

  const handleMouseEnter = () => {
    const s = stateRef.current;
    if (!s.dragging && Math.abs(s.bvx) < 25) {
      s.bvx += isDark ? 38 : -38;
      ensurePhysicsRunning();
    }
  };

  // 100% opaque stroke so overlapping round caps at cord joints never alpha-blend into a visible dot
  const cordColorClass = isPullArmed
    ? "stroke-slate-700 dark:stroke-slate-200 transition-colors duration-150"
    : "stroke-slate-600 dark:stroke-slate-300 transition-colors duration-300";

  return (
    <div
      ref={rootRef}
      className="pointer-events-none select-none"
      style={{ opacity: 0 }}
    >
      {/* Single z-[60] SVG layer (strictly above z-50 frosted navbar -> zero backdrop-filter flicker).
          Segments 1 & 3 are softly frosted & clipped strictly to the navbar pill so they read as behind the glass. */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full z-[60] overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="navbar-pill-clip">
            <rect ref={pillClipRectRef} x="0" y="16" width="320" height="58" rx="29" ry="29" />
          </clipPath>
          <mask id="mask-outside-pill" maskUnits="userSpaceOnUse">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            <rect ref={pillMaskRectRef} x="0" y="16" width="320" height="58" rx="29" ry="29" fill="black" />
          </mask>
          <filter id="cord-behind-glass" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.3" />
          </filter>
        </defs>

        {/* Minimalist ceiling canopy mount */}
        <g ref={canopyGroupRef}>
          <path
            d="M -13 0 L 13 0 L 8.5 5.5 L -8.5 5.5 Z"
            className="fill-slate-600 dark:fill-slate-400"
          />
          <circle cx={0} cy={5.5} r={2.3} className="fill-slate-400 dark:fill-slate-300" />
        </g>

        {/* Behind-glass segments (1 & 3): softly blurred & clipped to exact navbar pill shape */}
        <g clipPath="url(#navbar-pill-clip)" filter="url(#cord-behind-glass)" opacity="0.34">
          {/* Segment 1: portion of the smooth ceiling->wrap curve passing behind the frosted pill */}
          <path
            ref={seg1BehindRef}
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cordColorClass}
          />
          {/* Segment 3: top of wrap straight down behind glass to bottom exit */}
          <path
            ref={seg3BehindRef}
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cordColorClass}
          />
        </g>

        {/* Segment 0 (crisp, strictly OUTSIDE the pill via mask): continuous smooth curve from ceiling */}
        <path
          ref={seg0OutsideRef}
          mask="url(#mask-outside-pill)"
          fill="none"
          strokeWidth={isPullArmed ? 2.5 : 2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cordColorClass}
        />

        {/* Segment 2 (crisp, UPFRONT on the pill): ONE upright wrap across the front of the top bar */}
        <path
          ref={seg2FrontWrapRef}
          fill="none"
          strokeWidth={isPullArmed ? 2.5 : 2.3}
          strokeLinecap="round"
          className={cordColorClass}
        />

        {/* Segment 4 (crisp, strictly OUTSIDE the pill via mask): continuous un-nailed cord from top of wrap to bulb */}
        <path
          ref={seg4TailRef}
          mask="url(#mask-outside-pill)"
          fill="none"
          strokeWidth={isPullArmed ? 2.5 : 2.3}
          strokeLinecap="round"
          className={cordColorClass}
        />
      </svg>

      {/* Interactive draggable Edison glass bulb (z-61) */}
      <div
        ref={bulbGroupRef}
        role="button"
        tabIndex={0}
        aria-label={
          isDark
            ? "Pull and release or click bulb to switch to light theme"
            : "Pull and release or click bulb to switch to dark theme"
        }
        aria-pressed={!isDark}
        title="Click or pull down & release to switch theme"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={() => {
          if (stateRef.current.dragging) {
            completeActiveDrag(true);
          }
        }}
        onTouchStart={() => unlockThemeAudio()}
        onTouchEnd={() => unlockThemeAudio()}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        style={{
          touchAction: "none",
          transformOrigin: "50% 6px",
          willChange: "transform",
        }}
        className={`bulb-trigger pointer-events-auto fixed top-0 left-0 z-[61] w-12 h-16 flex items-start justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Detailed Vector Edison Glass Bulb */}
        <svg
          width="36"
          height="52"
          viewBox="0 0 36 52"
          fill="none"
          className="relative z-10 overflow-visible scale-[0.86] md:scale-95 origin-top"
          aria-hidden="true"
        >
          <defs>
            {/* Realistic inverse-square atmospheric light aura */}
            <radialGradient id="bulb-aura-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.65" />
              <stop offset="18%" stopColor="#FDE68A" stopOpacity="0.42" />
              <stop offset="40%" stopColor="#FBBF24" stopOpacity="0.18" />
              <stop offset="66%" stopColor="#F59E0B" stopOpacity="0.06" />
              <stop offset="86%" stopColor="#F59E0B" stopOpacity="0.015" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>

            {/* Warm incandescent glass interior with golden refracted rim */}
            <radialGradient id="bulb-lit-grad" cx="50%" cy="52%" r="56%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#FFFBEB" />
              <stop offset="62%" stopColor="#FDE68A" />
              <stop offset="88%" stopColor="#F59E0B" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#D97706" stopOpacity="0.92" />
            </radialGradient>

            {/* Inner hot tungsten core glow */}
            <radialGradient id="bulb-core-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#FEF3C7" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </radialGradient>

            {/* Smoked dark glass when OFF */}
            <radialGradient id="bulb-off-grad" cx="42%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#475569" stopOpacity="0.55" />
              <stop offset="65%" stopColor="#1E293B" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </radialGradient>

            {/* Subtle optical bloom for the glowing tungsten filament */}
            <filter id="bulb-filament-glow" x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="1.35" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Living atmospheric light field — strictly visible ONLY when bulb is ON */}
          <g className="bulb-lit-layer">
            <circle
              cx="18"
              cy="30"
              r="54"
              fill="url(#bulb-aura-grad)"
              className="bulb-living-aura"
            />
          </g>

          {/* Cord collar / brass-slate Edison screw socket */}
          <rect x="13" y="2" width="10" height="4" rx="1.5" className="fill-slate-600 dark:fill-slate-400" />
          <rect x="12" y="6" width="12" height="7" rx="2" className="fill-slate-500 dark:fill-slate-500" />
          <line x1="12.5" y1="8.3" x2="23.5" y2="8.3" className="stroke-slate-300/60 dark:stroke-slate-300/40" strokeWidth="0.9" />
          <line x1="12.5" y1="10.7" x2="23.5" y2="10.7" className="stroke-slate-300/60 dark:stroke-slate-300/40" strokeWidth="0.9" />

          {/* OFF state glass & filament layer (CSS-coupled to html.dark — zero glow when off) */}
          <g className="bulb-off-layer">
            <path
              d="M 12.5 13 C 12.5 17 5.5 21 5.5 31 C 5.5 38.8 11 45 18 45 C 25 45 30.5 38.8 30.5 31 C 30.5 21 23.5 17 23.5 13 Z"
              fill="url(#bulb-off-grad)"
              stroke="#64748B"
              strokeOpacity="0.65"
              strokeWidth="1.25"
            />
            <path
              d="M 15.5 14 L 15.5 26 C 15.5 28.5 14 30 14 32 C 14 34 16 35 18 35 C 20 35 22 34 22 32 C 22 30 20.5 28.5 20.5 26 L 20.5 14"
              stroke="#94A3B8"
              strokeOpacity="0.45"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 9.8 26.5 C 9.2 30.5 10.2 34.5 12.2 37.2"
              stroke="#FFFFFF"
              strokeOpacity="0.35"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>

          {/* ON / LIT state glass, hot incandescent core & glowing tungsten filament */}
          <g className="bulb-lit-layer">
            <path
              d="M 12.5 13 C 12.5 17 5.5 21 5.5 31 C 5.5 38.8 11 45 18 45 C 25 45 30.5 38.8 30.5 31 C 30.5 21 23.5 17 23.5 13 Z"
              fill="url(#bulb-lit-grad)"
              stroke="#F59E0B"
              strokeOpacity="0.85"
              strokeWidth="1.15"
            />
            {/* Hot tungsten inner core */}
            <circle cx="18" cy="30" r="8.5" fill="url(#bulb-core-grad)" />
            {/* Glowing tungsten filament */}
            <path
              d="M 15.5 14 L 15.5 26 C 15.5 28.5 14 30 14 32 C 14 34 16 35 18 35 C 20 35 22 34 22 32 C 22 30 20.5 28.5 20.5 26 L 20.5 14"
              stroke="#FFFFFF"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#bulb-filament-glow)"
            />
            {/* Crisp glass specular reflection */}
            <path
              d="M 9.8 26.5 C 9.2 30.5 10.2 34.5 12.2 37.2"
              stroke="#FFFFFF"
              strokeOpacity="0.85"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
