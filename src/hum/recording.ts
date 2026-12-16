// The hum itself: real ground motion, sped up.
import { speaker } from '../audio';
import { FIRST_DAY, SECONDS_PER_DAY, SPEED_UP } from './data';

const DATA_RATE = SPEED_UP / 10; // one value every 10 s, played 40,000 times faster

let samples: Float32Array | null = null;
let recording: AudioBuffer | null = null;
let playing: { source: AudioBufferSourceNode; out: GainNode } | null = null;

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

export const stopHum = (): void => {
  if (playing) {
    const now = playing.source.context.currentTime;
    playing.out.gain.setTargetAtTime(0, now, 0.03);
    playing.source.stop(now + 0.2);
  }
  playing = null;
};

/** Plays the recording between two days of September. `only` keeps just the pitch of the hum. */
export const playHum = (from: number, to: number, only = false): void => {
  stopHum();
  const sound = speaker();
  if (!sound || !samples) return;
  const { ctx, out: master } = sound;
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
