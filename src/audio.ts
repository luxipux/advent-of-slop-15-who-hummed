// Sound: the mute button and a few paper and stamp noises, all made with Web Audio.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

/** Call from a click: browsers only start sound after one. */
export const wake = (): void => {
  if (ctx === null) {
    try {
      ctx = new AudioContext();
    } catch {
      return; // no sound on this device; everything is also drawn
    }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
};

export const isMuted = (): boolean => muted;
export const setMuted = (next: boolean): void => {
  muted = next;
  if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.02);
};

/** The output that respects the mute button, or null when this device has no sound. */
export const speaker = (): { ctx: AudioContext; out: GainNode } | null => {
  wake();
  return ctx && master ? { ctx, out: master } : null;
};

const noise = (audio: AudioContext, seconds: number): AudioBufferSourceNode => {
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  return source;
};

const burst = (type: BiquadFilterType, frequency: number, seconds: number, loud: number, attack = 0.002): void => {
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const source = noise(ctx, seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(loud, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  source.connect(filter).connect(gain).connect(master);
  source.start(now);
};

export const thud = (): void => {
  wake();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const tone = ctx.createOscillator();
  const gain = ctx.createGain();
  tone.frequency.setValueAtTime(150, now);
  tone.frequency.exponentialRampToValueAtTime(48, now + 0.12);
  gain.gain.setValueAtTime(0.7, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  tone.connect(gain).connect(master);
  tone.start(now);
  tone.stop(now + 0.25);
  burst('lowpass', 900, 0.09, 0.35);
};
export const rustle = (): void => {
  wake();
  burst('bandpass', 3200, 0.28, 0.09, 0.08);
};
export const tick = (): void => {
  wake();
  burst('bandpass', 2000, 0.03, 0.14);
};
export const splash = (): void => burst('lowpass', 700, 1.6, 0.4, 0.12);
export const rumble = (): void => burst('lowpass', 160, 2.2, 0.9, 0.3);
/** One ping of an echo sounder; the echo comes back later from deeper water. */
export const ping = (delay: number): void => {
  const to = speaker();
  if (!to) return;
  for (const [at, loud] of [[0, 0.22], [delay, 0.1]] as const) {
    const now = to.ctx.currentTime + at;
    const tone = to.ctx.createOscillator();
    const gain = to.ctx.createGain();
    tone.frequency.value = 1180;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(loud, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    tone.connect(gain).connect(to.out);
    tone.start(now);
    tone.stop(now + 0.55);
  }
};
