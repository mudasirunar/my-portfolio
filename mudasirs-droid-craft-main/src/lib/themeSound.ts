/**
 * Browser autoplay-compliant procedural mechanical pull-chain / light-switch sound synthesizer.
 *
 * Strictly complies with Chrome, Safari, iOS Safari, and Firefox autoplay policies:
 * - Never creates or resumes AudioContext on page load.
 * - Lazily initializes a single shared AudioContext only inside a user gesture (pointerdown/keydown).
 * - Silently no-ops if audio is blocked or unavailable.
 */

let sharedAudioCtx: AudioContext | null = null;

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
