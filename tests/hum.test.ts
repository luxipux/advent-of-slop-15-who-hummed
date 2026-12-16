// The case has to be solvable from the shipped data, and the points have to favour the investigation.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { FJORD, type Station, destination, distanceKm, missKm, project, unproject } from '../src/hum/geo.ts';
import { type Findings, TRUTH, score } from '../src/hum/score.ts';

const data = (name: string): Buffer => readFileSync(new URL(`../public/data/${name}`, import.meta.url));
const seismic = JSON.parse(data('seismic.json').toString()) as { stations: Station[] };
const timed = seismic.stations.filter((s) => s.arrival_s !== undefined);

const perfect: Findings = {
  onsetErrorH: 1, circles: 5, pinErrorKm: 120, stamps: TRUTH, glacier: true, water: true, wrongTaps: 0,
  accusation: { where: 'dickson', starter: 'landslide', singer: 'water' }, hints: 0, seconds: 200,
};

/** Loudness of one pitch (Goertzel) in a day of the ALE recording, 10 s samples. */
const level = (mHz: number, day: number): number => {
  const raw = data('ale.i16');
  let re = 0;
  let im = 0;
  for (let i = (day - 14) * 8640; i < (day - 13) * 8640; i++) {
    const v = raw.readInt16LE(i * 2);
    const w = 2 * Math.PI * mHz * 1e-3 * i * 10;
    re += v * Math.cos(w);
    im += v * Math.sin(w);
  }
  return Math.hypot(re, im) / 8640;
};

test('the hum is in the shipped recording: absent on the 15th, there on the 17th, at 92 seconds', () => {
  assert.ok(level(10.872, 17) > 30 * level(10.872, 15));
  const pitches = Array.from({ length: 101 }, (_, i) => 10 + i * 0.02);
  const loudest = pitches.reduce((a, b) => (level(b, 17) > level(a, 17) ? b : a));
  assert.ok(Math.abs(1000 / loudest - 92) < 0.5, `period ${1000 / loudest} s`);
});

test('all stations carry the same note', () => {
  assert.equal(seismic.stations.length, 6);
  for (const s of seismic.stations) assert.ok(Math.abs(s.tone_mHz - 10.872) < 0.005);
});

test('the circles meet in East Greenland, near the fjord but not on it', () => {
  let best = { miss: Infinity, pin: FJORD, start: 0 };
  for (let start = -180; start <= 180; start += 10)
    for (let lat = 50; lat < 86; lat += 0.5)
      for (let lon = -80; lon < 30; lon += 1) {
        const miss = missKm({ lat, lon }, timed, start);
        if (miss < best.miss) best = { miss, pin: { lat, lon }, start };
      }
  console.log('best fit', best, 'km off', Math.round(distanceKm(best.pin, FJORD)));
  assert.ok(best.miss < 30);
  assert.ok(distanceKm(best.pin, FJORD) < 250);
});

test('projection and distances agree', () => {
  const p = unproject(...project(FJORD));
  assert.ok(distanceKm(p, FJORD) < 0.1);
  assert.ok(Math.abs(distanceKm(FJORD, destination(FJORD, 100, 1234)) - 1234) < 0.1);
});

test('points: the investigation is worth four times the name', () => {
  const best = score(perfect);
  assert.deepEqual([best.detective, best.accusation, best.total, best.title], [80, 20, 100, 'Chief detective']);
  const guess = score({ ...perfect, onsetErrorH: null, circles: 0, pinErrorKm: null, stamps: {}, glacier: false, water: false });
  assert.equal(guess.title, 'Lucky guesser');
  assert.ok(guess.total <= 25);
  const slow = score({ ...perfect, hints: 4, seconds: 1800 });
  assert.equal(slow.total, 100);
});
