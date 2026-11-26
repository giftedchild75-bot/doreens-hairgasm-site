/**
 * Ambient score, generated live with Web Audio (no audio files to download). A warm detuned pad
 * whose filter opens as the journey progresses, plus a soft breath of filtered noise at every cut
 * between shots, so sound and picture change together. Starts only after the visitor taps
 * "Sound on" (browsers block autoplay anyway).
 */
export interface Score {
  setOn(on: boolean): void;
  update(progress: number): void;
  cue(shotIndex: number): void;
  dispose(): void;
}

const CHORDS = [
  [110, 164.8, 220, 277.2], // A minor-ish, the veil
  [98, 146.8, 196, 246.9], // the gallery
  [123.5, 185, 246.9, 311.1], // the studio, warmer
  [130.8, 196, 261.6, 329.6], // the crown, resolved
];

export function createScore(): Score | null {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 500; filter.Q.value = 0.7; filter.connect(master);
  const voices = CHORDS[0].map((f, i) => {
    const o = ctx.createOscillator(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = (i - 1.5) * 6;
    const g = ctx.createGain(); g.gain.value = 0.11 / (1 + i * 0.4);
    o.connect(g).connect(filter); o.start();
    return o;
  });
  // breath: looped noise through a band-pass, swelled at cuts
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buf.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 0.6;
  const ng = ctx.createGain(); ng.gain.value = 0;
  noise.connect(bp).connect(ng).connect(master); noise.start();
  let on = false;

  return {
    setOn(v) {
      on = v;
      if (v && ctx.state === "suspended") void ctx.resume();
      master.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.6);
    },
    update(p) {
      if (!on) return;
      filter.frequency.setTargetAtTime(380 + p * 1800, ctx.currentTime, 0.4);
    },
    cue(i) {
      if (!on) return;
      const chord = CHORDS[Math.min(i, CHORDS.length - 1)];
      voices.forEach((o, k) => o.frequency.setTargetAtTime(chord[k], ctx.currentTime, 0.8));
      ng.gain.cancelScheduledValues(ctx.currentTime);
      ng.gain.setTargetAtTime(0.09, ctx.currentTime, 0.15);
      ng.gain.setTargetAtTime(0, ctx.currentTime + 0.5, 0.5);
      bp.frequency.setTargetAtTime(600 + i * 300, ctx.currentTime, 0.3);
    },
    dispose() { void ctx.close(); },
  };
}
