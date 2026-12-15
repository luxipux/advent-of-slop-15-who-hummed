// The hum (real ground motion, sped up) and a few paper and stamp sounds, all made with Web Audio.
import { FIRST_DAY, SECONDS_PER_DAY, SPEED_UP } from './data';

const DATA_RATE = SPEED_UP / 10; // one value every 10 s, played 40,000 times faster

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let samples: Float32Array | null = null;
let recording: AudioBuffer | null = null;
let playing: { source: AudioBufferSourceNode; out: GainNode } | null = null;
let muted = false;

export const setRecording = (hum: Float32Array): void => {
  samples = hum;
};

/** Smooth (cubic) interpolation to the rate of the sound card; browsers refuse buffers as slow as 4,000 Hz. */
const toBuffer = (audio: AudioContext, data: Float32Array): AudioBuffer => {
  const length = Math.floor((data.length / DATA_RATE) * audio.sampleRate);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const out = buffer.getChannelData(0);
  const step = DATA_RATE / audio.sampleRate;
  for (let i = 0; i < length; i++) {
    const at = i * step;
    const k = Math.floor(at);
    const t = at - k;
    const p0 = data[k - 1] ?? 0;
    const p1 = data[k] ?? 0;
    const p2 = data[k + 1] ?? 0;
    const p3 = data[k + 2] ?? 0;
    out[i] = p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  }
  return buffer;
};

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

export const stopHum = (): void => {
  if (ctx && playing) {
    playing.out.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    playing.source.stop(ctx.currentTime + 0.2);
  }
  playing = null;
};

/** Plays the recording between two days of September. `only` keeps just the pitch of the hum. */
export const playHum = (from: number, to: number, only = false): void => {
  stopHum();
  wake();
  if (!ctx || !master || !samples) return;
  recording ??= toBuffer(ctx, samples);
  const source = ctx.createBufferSource();
  source.buffer = recording;
  // Lifts the quiet days a little, so that the fading note stays audible on small speakers.
  const press = ctx.createDynamicsCompressor();
  press.threshold.value = -34;
  press.ratio.value = 4;
  press.attack.value = 0.005;
  press.release.value = 0.12;
  const out = ctx.createGain();
  const length = (to - from) * SECONDS_PER_DAY;
  const now = ctx.currentTime;
  out.gain.setValueAtTime(0, now);
  out.gain.linearRampToValueAtTime(0.8, now + 0.03);
  out.gain.setValueAtTime(0.8, now + length - 0.08);
  out.gain.linearRampToValueAtTime(0, now + length);
  let last: AudioNode = source;
  if (only) {
    const tune = ctx.createBiquadFilter();
    tune.type = 'bandpass';
    tune.frequency.value = 0.01087 * SPEED_UP;
    tune.Q.value = 14;
    last = last.connect(tune);
  }
  last.connect(press).connect(out).connect(master);
  source.start(now, (from - FIRST_DAY) * SECONDS_PER_DAY, length);
  playing = { source, out };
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
