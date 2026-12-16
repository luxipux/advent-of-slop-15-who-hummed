// The reconstruction: a section across the fjord, drawn to scale from the numbers in the paper.
import { rumble, splash } from '../audio';
import { playHum, stopHum } from './recording';
import type { Chapter } from './case';
import { FIRST_DAY, SECONDS_PER_DAY, START_OF_HUM } from './data';
import { continueButton, heading } from '../parts';
import { PAPER } from './suspects';
import { a, calm, h, sharpCanvas } from '../ui';

type Points = [number, number][];

const WIDE = 2.7; // km
const DEEP = 0.54;
const PEAK: [number, number] = [4.15, 1.2];
const END_OF_HUM = 25.5;
// Seconds of each act.
const MELT = 3.6;
const FALL = 2.2;
const WAVE = 5.2;
const SONG = (END_OF_HUM - START_OF_HUM) * SECONDS_PER_DAY;
const TOTAL = MELT + FALL + WAVE + SONG;

const CAPTIONS: [number, string, string][] = [
  [0, 'For decades', 'A small glacier in a steep gully gets thinner. It was propping up the mountain above it.'],
  [MELT, '16 September 2023, about 12:35 UTC', 'The top gives way. About 25 million cubic metres of rock and ice race down the gully.'],
  [MELT + FALL, 'Seconds later', 'The first splash climbs about 200 metres up the shore. Later waves still reach up to 110 metres.'],
  [
    MELT + FALL + WAVE,
    '',
    'The landslide is long over. The water rocks from wall to wall, about 7 metres high at first, and nudges the whole planet once every 92 seconds. The fjord sings.',
  ],
];

const ease = (t: number): number => t * t * (3 - 2 * t);
const part = (t: number): number => ease(Math.min(1, Math.max(0, t)));

const GROUND: Points = [
  [-9, 1], [-1.6, 0.95], [-0.75, 0.62], [-0.3, 0.24], [0, 0], [0.22, -0.3], [0.6, -0.5], [1, -DEEP], [1.75, -DEEP],
  [2.2, -0.48], [2.5, -0.28], [WIDE, 0], [2.95, 0.2], [3.2, 0.42], [3.42, 0.6], [3.78, 0.74], [4.35, 0.9], [9, 0.9], [9, -3], [-9, -3],
];
const TRACK: Points = [PEAK, [3.78, 0.84], [3.3, 0.55], [2.95, 0.26], [WIDE, 0.04], [2.3, -0.35], [1.8, -0.48]];

const drawScene = (c: CanvasRenderingContext2D, w: number, hh: number, t: number, loud: (day: number) => number): void => {
  const k = Math.min(w / 5.3, hh / 2.12);
  const ox = (w - 5.3 * k) / 2 + 0.75 * k;
  const oy = hh - (DEEP + 0.16) * k;
  const X = (x: number): number => ox + x * k;
  const Y = (y: number): number => oy - y * k;
  const path = (points: Points): void => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
  };
  const fall = t - MELT;
  const wave = fall - FALL;
  const song = wave - WAVE;

  c.fillStyle = '#e6ebe4';
  c.fillRect(0, 0, w, hh);

  // Water: level, then one crest there and back, then the slow rocking.
  const surface: Points = [];
  for (let i = 0; i <= 90; i++) {
    const x = -0.28 + (i / 90) * (WIDE + 0.56);
    let y = 0;
    if (wave > 0) {
      const crest = WIDE * (1 - Math.abs(((wave * 0.55) % 2) - 1));
      const size = 0.2 * Math.exp(-wave * 0.3) * part(wave / 0.35) * (1 - part((wave - WAVE + 1.5) / 1.5));
      y += size * Math.exp(-(((x - (WIDE - crest)) / 0.34) ** 2));
      const day = START_OF_HUM + Math.max(0, song) / SECONDS_PER_DAY;
      const rocking = 0.15 * loud(day) * part((song + 1.5) / 1.5);
      y += rocking * Math.cos((Math.PI * Math.min(WIDE, Math.max(0, x))) / WIDE) * Math.sin((wave * Math.PI * 2) / 1.6);
    }
    surface.push([x, y]);
  }
  path([...surface, [WIDE + 0.3, -0.7], [-0.3, -0.7]]);
  c.fillStyle = '#2f7f86';
  c.fill();
  path(surface);
  c.strokeStyle = '#f4fbf9';
  c.lineWidth = 2;
  c.stroke();

  // Rock: the north wall on the left, the south wall with the gully on the right.
  path(GROUND);
  c.fillStyle = '#6d675c';
  c.fill();
  c.strokeStyle = '#453f36';
  c.lineWidth = 1.5;
  c.stroke();

  // The glacier that gets thinner, 600 to 900 m up.
  if (fall < 0.6) {
    const ice = 0.2 * (1 - 0.62 * part(t / (MELT - 0.8)));
    path([
      [3.3, 0.5], [3.42, 0.6 + ice * 0.7], [3.78, 0.74 + ice], [3.98, 0.82 + ice * 0.8], [4, 0.8], [3.78, 0.74], [3.42, 0.6],
    ]);
    c.fillStyle = '#bfdde2';
    c.fill();
    c.strokeStyle = '#6fa3ac';
    c.stroke();
    c.strokeStyle = '#453f36';
  }
  // The peak, then the same rock on its way down.
  const gone = fall > 0;
  const ridge: Points = gone ? [[4.08, 0.82], [4.4, 1], [4.62, 0.98], [9, 0.9]] : [[3.84, 0.75], [3.93, 0.98], PEAK, [4.35, 1.1], [4.62, 0.98], [9, 0.9]];
  path([...ridge, [9, -3], [4.35, 0.6]]);
  c.fillStyle = '#6d675c';
  c.fill();
  path(ridge);
  c.stroke();
  if (gone && fall < FALL + 1.2) {
    for (let i = 0; i < 46; i++) {
      const own = fall - (i % 23) * 0.034;
      const p = Math.min(1, Math.max(0, own / (FALL + 0.4))) ** 1.7 * (TRACK.length - 1);
      const n = Math.min(TRACK.length - 2, Math.floor(p));
      const [ax, ay] = TRACK[n]!;
      const [bx, by] = TRACK[n + 1]!;
      const f = p - n;
      const x = ax + (bx - ax) * f + Math.sin(i * 12.9) * 0.07;
      const y = ay + (by - ay) * f + Math.abs(Math.cos(i * 7.3)) * 0.12;
      c.beginPath();
      c.arc(X(x), Y(y), (0.025 + (i % 5) * 0.011) * k, 0, 7);
      c.fillStyle = i % 4 === 0 ? '#bfdde2' : '#5a5246';
      c.fill();
    }
  }

  // Sizes.
  c.font = `${w < 560 ? 13 : 16}px "Zilla Slab", serif`;
  c.textAlign = 'center';
  c.fillStyle = '#f3f4ee';
  c.fillText('2.7 km wide', X(WIDE / 2), Y(-0.24));
  c.fillText('540 m deep', X(WIDE / 2), Y(-0.24) + (w < 560 ? 15 : 20));
  c.fillStyle = '#1b2426';
  if (!gone) c.fillText('1,200 m', X(PEAK[0]), Y(PEAK[1]) - 8);
  if (wave > 0 && wave < WAVE - 1) {
    c.strokeStyle = '#1b2426';
    c.setLineDash([5, 4]);
    c.lineWidth = 1;
    path([[-0.2, 0.2], [WIDE + 0.2, 0.2]]);
    c.stroke();
    c.setLineDash([]);
    c.fillText('200 m', X(WIDE / 2), Y(0.2) - 6);
  }
};

export const reconstruct: Chapter = (sheet, file, next) => {
  const levels = file.evidence.toneLevel;
  const ale = levels.data['II.ALE'] ?? [];
  const top = Math.max(...ale);
  // The real loudness at station ALE drives the height of the water (its root, so that the last days still move).
  const loud = (day: number): number => {
    if (day < 17) return 1;
    const at = ((day - FIRST_DAY) * 86_400) / levels.step_s - 0.5;
    const i = Math.floor(at);
    const v = (ale[i] ?? 0) + ((ale[i + 1] ?? 0) - (ale[i] ?? 0)) * (at - i);
    return Math.sqrt(Math.max(0, v) / top);
  };
  let t = 0;
  let frame = 0;
  let last = 0;
  let cue = 0;
  const canvas = h('canvas', {
    class: 'scene',
    role: 'img',
    'aria-label': 'Section across the fjord: the mountain top falls, the water climbs, then rocks from wall to wall',
  });
  const when = h('b');
  const what = h('span');
  const view = sharpCanvas(canvas, (c, w, hh) => drawScene(c, w, hh, t, loud));

  const caption = (): void => {
    const [, title, text] = CAPTIONS.findLast(([from]) => t >= from) ?? CAPTIONS[0]!;
    const days = Math.max(0, t - (TOTAL - SONG)) / SECONDS_PER_DAY;
    const name = title || `${Math.floor(START_OF_HUM + days)} September, day ${Math.min(9, Math.floor(days) + 1)} of 9`;
    if (when.textContent !== name) when.textContent = name;
    if (what.textContent !== text) what.textContent = text;
  };
  const end = (): void => {
    cancelAnimationFrame(frame);
    stopHum();
    t = TOTAL;
    view.redraw();
    caption();
    skip.remove();
  };
  const step = (now: number): void => {
    t += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (cue === 0 && t >= MELT) {
      cue = 1;
      rumble();
    }
    if (cue === 1 && t >= MELT + FALL - 0.2) {
      cue = 2;
      splash();
    }
    if (cue === 2 && t >= MELT + FALL + WAVE) {
      cue = 3;
      playHum(START_OF_HUM, END_OF_HUM);
    }
    caption();
    view.redraw();
    if (t >= TOTAL) end();
    else frame = requestAnimationFrame(step);
  };
  const skip = h('button', { type: 'button', class: 'quiet', onclick: end }, 'Skip the film');

  sheet.append(
    heading(
      'What really happened',
      'A cut across the fjord, to scale. Only the slow rocking is drawn higher (about 20 times) and quicker than it was, or you would not see it.',
    ),
    h('figure', { class: 'film' }, canvas, h('figcaption', {}, when, what)),
    skip,
    h(
      'table',
      { class: 'records facts' },
      h('caption', {}, 'Numbers from the study'),
      ...[
        ['Rock and ice that fell', '25 million m³'],
        ['First splash up the shore', 'about 200 m'],
        ['Rocking of the water at its strongest (simulated)', '7.4 m'],
        ['One swing, there and back', '92 s'],
        ['Heard by seismographs for', '9 days'],
      ].map(([name, much]) => h('tr', {}, h('td', {}, name ?? ''), h('td', {}, much ?? ''))),
    ),
    h(
      'p',
      {},
      'A standing wave like this is called a seiche. The case was cracked by a large international team: ',
      a(PAPER, 'Svennevig et al., “A rockslide-generated tsunami in a Greenland fjord rang Earth for 9 days”, Science, 2024'),
      '.',
    ),
    continueButton('Get my result', next),
  );
  if (calm()) end();
  else {
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  return () => {
    cancelAnimationFrame(frame);
    stopHum();
    view.stop();
  };
};
