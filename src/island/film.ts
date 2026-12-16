// The reconstruction: 136 years in which a doubt turns into an island, and one ship that looks.
import { ping } from '../audio';
import { continueButton, finding, heading, table } from '../parts';
import { a, calm, h, sharpCanvas } from '../ui';
import { type Case, type Chapter, SOURCE } from './case';
import { OUTLINE, SPOT } from './model';
import { drawSheet } from './sheets';
import { profile } from './suspects';

const ACTS: [number, string, string][] = [
  [0, '1876', 'A whaling ship reports a line of sandy islands. Nobody confirms it.'],
  [3, '1888 to 1908', 'Mapmakers draw a dotted shape. The British chart adds a note: Velocity 1876.'],
  [6, '1970s and 1985', 'French and Australian chart makers look for it, find nothing and delete it.'],
  [9, 'Around 1990', 'Old paper charts become a computer file. The island becomes a coastline, without a note.'],
  [12, '2008', 'A world depth grid takes the coastline over. Now the island even has a height: one metre.'],
  [15, 'October 2012', 'A research ship passes five kilometres to the south. No land. The shallowest sounding on this stretch is about 1,300 metres.'],
  [21, 'November 2012', 'The island is deleted from the web maps. There was nothing to delete in the sea.'],
];
const TOTAL = 24;
const SAIL = 15;

const clamp = (v: number): number => Math.min(1, Math.max(0, v));

const drawScene = (c: CanvasRenderingContext2D, w: number, hh: number, t: number, file: Case): void => {
  const small = w < 560;
  const g = file.evidence.depth;
  const line = profile(g, g.now, SPOT.lat);
  const [west, east] = [line[0]!.lon, line.at(-1)!.lon];
  const X = (lon: number): number => ((lon - west) / (east - west)) * w;
  const top = Math.round(hh * 0.56); // the line between the map and the section
  const ink = '#1b2426';

  // Above: the sea from above, with the island as the maps of the day had it
  c.fillStyle = '#cfdedd';
  c.fillRect(0, 0, w, top);
  c.fillStyle = '#7f9f9f66';
  for (let i = 1; i < 6; i++) c.fillRect((w / 6) * i, 0, 1, top);
  for (let i = 1; i < 3; i++) c.fillRect(0, (top / 3) * i, w, 1);
  const cx = X(SPOT.lon);
  const cy = top * 0.42;
  const tall = top * 0.3;
  const wide = tall * 0.23;
  const oval = (): void => {
    c.beginPath();
    c.ellipse(cx, cy, wide, tall, 0, 0, 7);
  };
  c.save();
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.globalAlpha = 1 - clamp((t - 21) / 1.6);
  let label = '';
  if (t < 3) {
    c.globalAlpha = clamp(t / 1.2) * 0.75;
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.ellipse(cx + (i % 2) * 3, cy + i * tall * 0.4, 3, 5, 0, 0, 7);
      c.stroke();
    }
    label = 'reported';
  } else if (t < 9) {
    c.globalAlpha = 1 - clamp((t - 6.5) / 1.5);
    c.setLineDash([2, 5]);
    c.lineWidth = 2.5;
    oval();
    c.stroke();
    label = 'Velocity 1876';
  } else if (t < 12) {
    c.lineWidth = 3;
    oval();
    c.stroke();
  } else if (t < 15) {
    c.fillStyle = '#f2c84f';
    c.lineWidth = 3;
    oval();
    c.fill();
    c.stroke();
    label = '+1 m';
  } else {
    oval();
    c.fill();
    label = 'Sandy Island';
  }
  c.setLineDash([]);
  c.fillStyle = ink;
  c.font = `600 ${small ? 16 : 19}px "Zilla Slab", serif`;
  c.fillText(label, cx + wide + 12, cy + 5);
  c.restore();

  // Below: the sea floor, which the ship uncovers as it goes
  const Y = (height: number): number => top + 4 - (height / 2600) * (hh - top - 8);
  const ship = clamp((t - SAIL) / 5.5) * (w + 60) - 30;
  c.fillStyle = '#b9d5d6';
  c.fillRect(0, top, w, hh - top);
  c.font = `600 ${small ? 14 : 16}px "Zilla Slab", serif`;
  if (t < SAIL) {
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.fillText('The sea floor: to be measured', w / 2, top + (hh - top) / 2);
    c.textAlign = 'left';
  } else {
    c.save();
    c.beginPath();
    c.rect(0, top, ship, hh - top);
    c.clip();
    c.fillStyle = '#6d675c';
    c.beginPath();
    c.moveTo(0, hh);
    for (const { lon, height } of line) c.lineTo(X(lon), Y(height));
    c.lineTo(w, hh);
    c.fill();
    c.fillStyle = '#b4232a38';
    c.fillRect(X(OUTLINE.west), top, X(OUTLINE.east) - X(OUTLINE.west), hh - top);
    c.restore();
    if (ship > cx + 10) {
      c.fillStyle = ink;
      c.fillText('two kilometres of water', X(OUTLINE.east) + 8, top + (hh - top) * 0.42);
    }
  }
  c.fillStyle = ink;
  c.fillRect(0, top - 1, w, 2);
  if (t >= SAIL && ship < w + 20) {
    const y = cy + tall + (top - cy - tall) * 0.5;
    c.fillStyle = '#b4232a';
    c.beginPath();
    c.moveTo(ship - 15, y - 5);
    c.lineTo(ship + 8, y - 5);
    c.lineTo(ship + 17, y);
    c.lineTo(ship + 8, y + 5);
    c.lineTo(ship - 15, y + 5);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(ship - 10, y - 3, 8, 6);
  }
};

export const film: Chapter = (sheet, file, next) => {
  let t = 0;
  let frame = 0;
  let last = 0;
  let pinged = 0;
  const canvas = h('canvas', {
    class: 'scene island-film',
    role: 'img',
    'aria-label':
      'The island on the maps grows from a few dots to a solid black shape. A ship passes it, the sea floor turns out to be two kilometres down, and the island fades away.',
  });
  const when = h('b');
  const what = h('span');
  const view = sharpCanvas(canvas, (c, w, hh) => drawScene(c, w, hh, t, file));
  const caption = (): void => {
    const [, title, text] = ACTS.findLast(([from]) => t >= from) ?? ACTS[0]!;
    if (what.textContent === text) return;
    when.textContent = title;
    what.textContent = text;
  };
  const end = (): void => {
    cancelAnimationFrame(frame);
    t = TOTAL;
    caption();
    view.redraw();
    skip.remove();
  };
  const step = (now: number): void => {
    t += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (pinged < 3 && t > SAIL + 1 + pinged * 1.6) {
      pinged++;
      ping(1);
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
      'Above, the island as the maps of each time had it. Below, the sea floor at that place, from the GEBCO grid of 2022. The ship and the island are drawn far too big.',
    ),
    h('figure', { class: 'film' }, canvas, h('figcaption', {}, when, what)),
    skip,
    table(
      '',
      ['Published numbers', ''],
      ['Size of the island in the data', '25 × 5 km'],
      ['Depth in the area, Australian survey', '1,488 to 2,353 m'],
      ['Shallowest on the 2012 crossing', 'about 1,300 m'],
      ['Off the Australian charts', '22 March 1985'],
      ['Found missing', 'October 2012'],
    ),
    h(
      'p',
      {},
      'Nobody had to lie for this. A crew reported what it thought it saw, and the old charts said whose word it was. The later copies just left that out. The cure was simple: somebody went and looked.',
    ),
    h('p', {}, 'Read it at the source: ', a(SOURCE.eosCopy, '“Obituary: Sandy Island”, Eos, April 2013'), ' and ', a(SOURCE.blog, 'the chart makers’ side of the story'), '.'),
    finding(
      true,
      'One more thing: it is still out there',
      h(
        'p',
        {},
        'We found it ourselves while we built this case. The land on our map sheets comes from Natural Earth, a good and free set of map data. Its countries file for small maps still has a sliver of New Caledonia at 19°13′ south, 159°57′ east. We checked the current file in December 2026.',
      ),
      h('div', { class: 'map-box flat paper ghost' }, drawSheet('today', file.evidence)),
      h(
        'p',
        { class: 'small' },
        'The shape is the one in the file, at twice its size. The detailed version of the same data no longer has it. ',
        a(SOURCE.ghost, 'See the file'),
        '.',
      ),
      continueButton('Get my result', next),
    ),
  );
  if (calm()) end();
  else {
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  return () => {
    cancelAnimationFrame(frame);
    view.stop();
  };
};
