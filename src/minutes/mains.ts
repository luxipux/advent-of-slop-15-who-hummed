// The hum of the mains: the swing itself and a few overtones, because small speakers cannot play 50 Hz.
import { speaker } from '../audio';

let playing: { tones: OscillatorNode[]; out: GainNode } | null = null;

export const stopMains = (): void => {
  if (!playing) return;
  const now = playing.out.context.currentTime;
  playing.out.gain.cancelScheduledValues(now);
  playing.out.gain.setTargetAtTime(0, now, 0.05);
  for (const tone of playing.tones) tone.stop(now + 0.4);
  playing = null;
};

export const playMains = (hz: number, seconds: number): void => {
  stopMains();
  const sound = speaker();
  if (!sound) return;
  const { ctx } = sound;
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, now);
  out.gain.linearRampToValueAtTime(0.16, now + 0.1);
  out.gain.setValueAtTime(0.16, now + seconds - 0.2);
  out.gain.linearRampToValueAtTime(0, now + seconds);
  out.connect(sound.out);
  const tones = ([[1, 1], [2, 0.8], [4, 0.35], [6, 0.18]] as const).map(([times, loud]) => {
    const tone = ctx.createOscillator();
    const level = ctx.createGain();
    tone.frequency.value = hz * times;
    level.gain.value = loud;
    tone.connect(level).connect(out);
    tone.start(now);
    tone.stop(now + seconds);
    return tone;
  });
  playing = { tones, out };
};
