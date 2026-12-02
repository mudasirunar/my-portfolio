/**
 * Browser autoplay-compliant procedural mechanical pull-chain / light-switch sound synthesizer.
 *
 * Strictly complies with Chrome, Safari, iOS Safari, and Firefox autoplay policies:
 * - Never creates or resumes AudioContext on page load.
 * - Lazily initializes a single shared AudioContext only inside a user gesture (pointerdown/keydown).
 * - Silently no-ops if audio is blocked or unavailable.
 */

let sharedAudioCtx: AudioContext | null = null;
let sharedWireBus: GainNode | null = null;

/**
 * Shared soft-clipping bus for wire sounds so they stay crisp & clearly audible even at
 * mid laptop/phone speaker volume without ever harsh-clipping at high volume.
 */
function getWireOutputBus(ctx: AudioContext): AudioNode {
  if (sharedWireBus && sharedWireBus.context === ctx) return sharedWireBus;
  const busGain = ctx.createGain();
  busGain.gain.setValueAtTime(2.4, ctx.currentTime);

  const limiter = ctx.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 255 - 1;
    curve[i] = Math.tanh(x * 1.75);
  }
  limiter.curve = curve;
  limiter.oversample = "2x";

  busGain.connect(limiter);
  limiter.connect(ctx.destination);
  sharedWireBus = busGain;
  return sharedWireBus;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (sharedAudioCtx) return sharedAudioCtx;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    sharedAudioCtx = new AudioCtx();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Call synchronously inside pointerdown / pointerup / touchend / keydown to unlock & resume
 * AudioContext within the user gesture window (including iOS Safari silent-buffer priming).
 */
export function unlockThemeAudio(): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {
        // Silently ignore if browser policy blocks audio
      });
      // Synchronously prime a 1-sample silent buffer so iOS Safari unlocks on touchend/pointerup
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    }
  } catch {
    // Ignore if blocked
  }
}

/**
 * Plays a crisp synthesized mechanical pull-switch click.
 * @param turningLightOn true when switching Dark -> Light (brighter click + subtle warm ping),
 *                       false when switching Light -> Dark (slightly deeper soft clack).
 */
export function playSwitchSound(turningLightOn: boolean): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  const trigger = () => {
    try {
      const now = ctx.currentTime;

      // Soft-clipping master bus maximizes perceived loudness on laptop/phone speakers without harsh clipping
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(1.85, now);

      const limiter = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 255 - 1;
        curve[i] = Math.tanh(x * 1.6);
      }
      limiter.curve = curve;
      limiter.oversample = "2x";

      masterGain.connect(limiter);
      limiter.connect(ctx.destination);

      // Helper: crisp mechanical transient burst right in the 1.2k–3.2kHz speaker sweet spot
      const playSnap = (startOffset: number, freq: number, dur: number, vol: number) => {
        const t = now + startOffset;
        const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.42));
        }

        const src = ctx.createBufferSource();
        src.buffer = buf;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(freq, t);
        filter.Q.setValueAtTime(0.95, t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);

        src.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        src.start(t);
        src.stop(t + dur + 0.005);
      };

      // Stage 1: Pull-chain detent pre-click ("ka-")
      playSnap(0, turningLightOn ? 2600 : 1900, 0.032, 0.85);

      // Stage 2: Main switch latch snap ("-CLACK!") 18ms later for authentic mechanical feel & high loudness
      playSnap(0.018, turningLightOn ? 2100 : 1350, 0.072, 1.35);

      // Stage 3: Punchy tactile switch-housing resonance (mid-range so small speakers reproduce it loudly)
      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(turningLightOn ? 720 : 520, now + 0.016);
      bodyOsc.frequency.exponentialRampToValueAtTime(turningLightOn ? 185 : 125, now + 0.082);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.setValueAtTime(0.95, now + 0.016);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(masterGain);
      bodyOsc.start(now + 0.016);
      bodyOsc.stop(now + 0.09);

      // Stage 4: Clear subtle glass filament ring when turning Light ON
      if (turningLightOn) {
        const pingOsc = ctx.createOscillator();
        pingOsc.type = "sine";
        pingOsc.frequency.setValueAtTime(1240, now + 0.02);
        pingOsc.frequency.exponentialRampToValueAtTime(980, now + 0.16);

        const pingGain = ctx.createGain();
        pingGain.gain.setValueAtTime(0.0001, now + 0.018);
        pingGain.gain.linearRampToValueAtTime(0.28, now + 0.026);
        pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.165);

        pingOsc.connect(pingGain);
        pingGain.connect(masterGain);
        pingOsc.start(now + 0.018);
        pingOsc.stop(now + 0.17);
      }
    } catch {
      // Fail silently if audio graph cannot run
    }
  };

  // Wait for AudioContext.resume() when suspended so transients aren't scheduled against a paused clock
  if (ctx.state === "suspended") {
    ctx
      .resume()
      .then(() => {
        if (ctx.state === "running") {
          trigger();
        }
      })
      .catch(() => {
        // Silently ignore if browser autoplay policy blocks non-tap gestures
      });
    return;
  }
  trigger();
}

/**
 * Subtle dynamic spool-ratchet / braided-cord pay-out tick as wire is stretched out
 * (either by dragging the bulb or by the desktop top bar collapsing).
 * Pitch & crispness scale live with stretch speed and total wire length paid out.
 */
let lastPayoutTickMs = 0;

export function playWirePayoutTick(speedPxPerSec: number, stretchRatio: number): void {
  if (!sharedAudioCtx || sharedAudioCtx.state !== "running") return;

  const nowMs = performance.now();
  // Rate-limit ticks cleanly so fast drags sound like a smooth mechanical ratchet, never a buzz
  const minIntervalMs = Math.max(24, 62 - Math.min(38, speedPxPerSec * 0.12));
  if (nowMs - lastPayoutTickMs < minIntervalMs) return;
  lastPayoutTickMs = nowMs;

  const ctx = sharedAudioCtx;
  try {
    const now = ctx.currentTime;
    const clampedStretch = Math.max(0, Math.min(1, stretchRatio));
    const clampedSpeed = Math.max(0, Math.min(1, speedPxPerSec / 260));

    // Short filtered noise burst (braided cord friction against spool)
    const dur = 0.018 + (1 - clampedSpeed) * 0.012;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.35));
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    // Higher tension & faster pull -> crisper, higher-pitched mechanical tick
    filter.frequency.setValueAtTime(980 + clampedStretch * 780 + clampedSpeed * 420, now);
    filter.Q.setValueAtTime(1.8, now);

    const tickGain = ctx.createGain();
    const vol = 0.36 + clampedSpeed * 0.34 + clampedStretch * 0.16;
    tickGain.gain.setValueAtTime(vol, now);
    tickGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const out = getWireOutputBus(ctx);
    noiseSrc.connect(filter);
    filter.connect(tickGain);
    tickGain.connect(out);
    noiseSrc.start(now);
    noiseSrc.stop(now + dur + 0.004);

    // Subtle mechanical spool detent tone
    const detentOsc = ctx.createOscillator();
    detentOsc.type = "triangle";
    const baseFreq = 320 + clampedStretch * 230 + clampedSpeed * 140;
    detentOsc.frequency.setValueAtTime(baseFreq, now);
    detentOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.022);

    const detentGain = ctx.createGain();
    detentGain.gain.setValueAtTime(0.18 + clampedSpeed * 0.16, now);
    detentGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    detentOsc.connect(detentGain);
    detentGain.connect(out);
    detentOsc.start(now);
    detentOsc.stop(now + 0.026);
  } catch {
    // Ignore if blocked
  }
}

/**
 * Distance-driven spool wind-up sound (the exact physical counterpart to playWirePayoutTick,
 * with ZERO continuous/looping nodes so grabbing or re-stretching the bulb mid-way NEVER glitches!):
 * - Fires one smooth, rounded ~26ms spool-wind step per ~8.5px of wire actually pulled up.
 * - Short wire: 2–3 slow, quiet, unhurried soft wind steps.
 * - Long wire: starts with slow gentle steps, accelerates into a fluid, stronger upward-pitching
 *   mechanical spool wind as the reel speeds up, eases down near home, and finishes with a soft seat thud.
 */
let isRetractingAudio = false;
let lastRetractFrameMs = 0;
let lastWindStepMs = 0;
let retractDistAccum = 0;
let retractPeakLengthFactor = 0;

function playSpoolWindStep(
  ctx: AudioContext,
  speedNorm: number,
  lengthFactor: number,
  windProgress: number,
  endFade: number,
): void {
  try {
    const now = ctx.currentTime;
    const out = getWireOutputBus(ctx);

    // Intensity scales directly with wire length & live pull speed
    const intensity = (0.38 + lengthFactor * 0.62) * (0.6 + speedNorm * 0.4) * endFade;

    // 1. Smooth, cushioned braided-cord wind brush (rounded 4ms attack so it sounds silky, not sharp)
    const dur = 0.024 + (1 - speedNorm) * 0.01;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      // Smooth rounded envelope (rises gently over first 20%, decays smoothly)
      const env = Math.sin(Math.min(1, t * 5) * (Math.PI * 0.5)) * Math.exp(-t * 3.1);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    // Rises smoothly in pitch as wire winds tighter onto the ceiling spool
    const brushFreq = 780 + windProgress * 420 + speedNorm * 480 + lengthFactor * 260;
    filter.frequency.setValueAtTime(brushFreq, now);
    filter.Q.setValueAtTime(2.0, now);

    const brushGain = ctx.createGain();
    const brushVol = Math.max(0.001, (0.28 + speedNorm * 0.24) * intensity);
    brushGain.gain.setValueAtTime(brushVol, now);
    brushGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noiseSrc.connect(filter);
    filter.connect(brushGain);
    brushGain.connect(out);
    noiseSrc.start(now);
    noiseSrc.stop(now + dur + 0.004);

    // 2. Warm upward-inflecting mechanical spool wind tone (complements the downward payout detent)
    const windOsc = ctx.createOscillator();
    windOsc.type = "sine";
    const baseFreq = 240 + windProgress * 110 + speedNorm * 120 + lengthFactor * 85;
    windOsc.frequency.setValueAtTime(baseFreq * 0.76, now);
    windOsc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.024);

    const windGain = ctx.createGain();
    const windVol = Math.max(0.001, (0.16 + speedNorm * 0.14) * intensity);
    windGain.gain.setValueAtTime(0.0001, now);
    windGain.gain.linearRampToValueAtTime(windVol, now + 0.004);
    windGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    windOsc.connect(windGain);
    windGain.connect(out);
    windOsc.start(now);
    windOsc.stop(now + 0.028);
  } catch {
    // Ignore if blocked
  }
}

export function updateWireRetractSound(
  reelSpeed: number,
  remainingSlack: number,
  initialSlack: number,
): void {
  if (!sharedAudioCtx || sharedAudioCtx.state !== "running") return;
  const ctx = sharedAudioCtx;
  const nowMs = performance.now();

  const lengthFactor = Math.max(0, Math.min(1, (initialSlack - 10) / 105));

  if (!isRetractingAudio) {
    isRetractingAudio = true;
    lastRetractFrameMs = nowMs;
    lastWindStepMs = 0;
    retractDistAccum = 4.5; // Prime first gentle wind step promptly as pull begins
    retractPeakLengthFactor = lengthFactor;
  } else {
    retractPeakLengthFactor = Math.max(retractPeakLengthFactor, lengthFactor);
  }

  const dt = Math.min(0.033, Math.max(0, (nowMs - lastRetractFrameMs) / 1000));
  lastRetractFrameMs = nowMs;
  retractDistAccum += reelSpeed * dt;

  // Step spacing: ~8.5px of actual wire wound up onto the spool
  if (retractDistAccum < 8.5 || nowMs - lastWindStepMs < 26) return;
  retractDistAccum %= 8.5;
  lastWindStepMs = nowMs;

  const speedNorm = Math.max(0, Math.min(1, (reelSpeed - 30) / 190));
  const safeInit = Math.max(1, initialSlack);
  const windProgress = Math.max(0, Math.min(1, 1 - remainingSlack / safeInit));
  const endFade = Math.max(0, Math.min(1, remainingSlack / 7));

  if (endFade > 0.1) {
    playSpoolWindStep(ctx, speedNorm, retractPeakLengthFactor, windProgress, endFade);
  }
}

export function stopWireRetractSound(withSeatClick = false): void {
  const lf = retractPeakLengthFactor;
  isRetractingAudio = false;
  retractDistAccum = 0;
  lastWindStepMs = 0;
  retractPeakLengthFactor = 0;

  if (!withSeatClick || !sharedAudioCtx || sharedAudioCtx.state !== "running") return;
  const ctx = sharedAudioCtx;

  // Soft cushioned dock "thup" when the wire finishes seating home (scaled by wire length!)
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(195 + lf * 55, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.036);

    const g = ctx.createGain();
    const seatVol = 0.12 + lf * 0.16;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(seatVol, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    osc.connect(g);
    g.connect(getWireOutputBus(ctx));
    osc.start(now);
    osc.stop(now + 0.046);
  } catch {
    // Ignore
  }
}
