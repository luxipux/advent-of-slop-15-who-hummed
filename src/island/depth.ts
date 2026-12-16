// Chapter 2: sail to the island and drop soundings on it.
import { ping, tick } from '../audio';
import { continueButton, finding, heading, hint } from '../parts';
import { question } from '../question';
import { a, h, sharpCanvas } from '../ui';
import { type Chapter, metres, SOURCE } from './case';
import { cellAt, echoSeconds, inOutline, type LatLon, partOf, type Part, SPOT } from './model';
import { drawOutline, drawRaster, frame, raster, VIEW } from './sea';

const PLACE: Record<Part, string> = {
  north: 'The north end of the island',
  middle: 'The middle of the island',
  south: 'The south end of the island',
  outside: 'Open sea next to the island',
};
const LEFT: [Part, string][] = [
  ['north', 'its north end'],
  ['middle', 'its middle'],
  ['south', 'its south end'],
  ['outside', 'the sea next to it'],
];

export const depth: Chapter = (sheet, file, next) => {
  const { evidence, findings } = file;
  const g = evidence.depth;
  const pictures = { now: raster(g, g.now, false), full: raster(g, g.now, true), old: raster(g, g.old, false) };
  const drops: { at: LatLon; depth: number }[] = [];
  let ship: LatLon = { lat: SPOT.lat + 0.02, lon: SPOT.lon + 0.28 };
  let view: 'search' | 'full' | 'old' = 'search';

  const canvas = h('canvas', {
    class: 'depth',
    tabindex: '0',
    role: 'application',
    style: `aspect-ratio:${VIEW.cols}/${VIEW.rows}`,
    'aria-label': 'Sea chart with a dotted outline of the island. Move the ship with the arrow keys and press Enter to measure the depth.',
    onclick: (event) => {
      if (view !== 'search') return;
      const { offsetX, offsetY } = event as MouseEvent;
      ship = frame(g, canvas.clientWidth).back(offsetX, offsetY);
      sound();
    },
    onkeydown: (event) => {
      if (view !== 'search') return;
      const { key } = event as KeyboardEvent;
      const step = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[key];
      if (step) {
        const lat = Math.min(g.north - 17 * g.step, Math.max(g.north - 62 * g.step, ship.lat + step[0]! * 2 * g.step));
        const lon = Math.min(g.west + 78 * g.step, Math.max(g.west + 13 * g.step, ship.lon + step[1]! * g.step));
        ship = { lat, lon };
        chart.redraw();
      } else if (key === 'Enter' || key === ' ') sound();
      else return;
      event.preventDefault();
    },
  });
  const chart = sharpCanvas(canvas, (c, w, hh) => {
    const f = frame(g, w);
    const { X, Y, step } = f;
    if (view === 'search') {
      c.fillStyle = '#e9ebdf';
      c.fillRect(0, 0, w, hh);
      c.save();
      c.beginPath();
      for (const { at } of drops) {
        c.moveTo(X(at.lon) + step * 5, Y(at.lat));
        c.arc(X(at.lon), Y(at.lat), step * 5, 0, 7);
      }
      c.clip();
      drawRaster(c, pictures.now, w, hh);
      c.restore();
    } else drawRaster(c, pictures[view], w, hh);
    c.strokeStyle = view === 'search' ? '#1b242626' : '#ffffff40';
    c.lineWidth = 1;
    c.font = '14px "Courier Prime", monospace';
    c.fillStyle = view === 'search' ? '#47565a' : '#1b2426';
    c.textAlign = 'left';
    for (const lon of [159.5, 160, 160.5]) {
      c.beginPath();
      c.moveTo(X(lon), 0);
      c.lineTo(X(lon), hh);
      c.stroke();
    }
    for (const lat of [-19, -19.5]) {
      c.beginPath();
      c.moveTo(0, Y(lat));
      c.lineTo(w, Y(lat));
      c.stroke();
    }
    if (view === 'search') {
      c.fillText('160° E', X(160) + 5, hh - 8);
      c.fillText('19° S', 6, Y(-19) - 6);
    }
    drawOutline(c, f, view === 'full' ? '#b4232a' : '#1b2426');
    if (view !== 'search') return;
    drops.forEach(({ at, depth: d }, i) => {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(X(at.lon), Y(at.lat), 3, 0, 7);
      c.fill();
      if (i !== drops.length - 1) return;
      const text = metres(d);
      c.font = '700 17px "Courier Prime", monospace';
      const wide = c.measureText(text).width;
      const left = X(at.lon) + wide + 26 > w ? X(at.lon) - wide - 22 : X(at.lon) + 14;
      c.fillStyle = '#f3f4ee';
      c.fillRect(left, Y(at.lat) + 4, wide + 10, 24);
      c.fillStyle = '#1b2426';
      c.fillText(text, left + 5, Y(at.lat) + 21);
    });
    // The ship, seen from the side
    const [x, y] = [X(ship.lon), Y(ship.lat)];
    c.fillStyle = '#b4232a';
    c.beginPath();
    c.moveTo(x - 13, y - 9);
    c.lineTo(x + 13, y - 9);
    c.lineTo(x + 8, y - 1);
    c.lineTo(x - 9, y - 1);
    c.fill();
    c.fillStyle = '#1b2426';
    c.fillRect(x - 7, y - 16, 9, 7);
    c.fillRect(x + 4, y - 20, 2, 11);
  });

  const say = h('p', { class: 'readout', 'aria-live': 'polite' }, 'The dotted line is the island. Tap the chart to take the ship there.');
  const slot = h('div', { class: 'stack' });

  const sound = (): void => {
    // A finger is thicker than this island: a near miss still counts as a hit.
    if (!inOutline(ship) && inOutline(ship, 0.022)) ship = { ...ship, lon: SPOT.lon + (ship.lon - SPOT.lon) * 0.3 };
    const cell = cellAt(g, ship);
    const height = g.now[cell] ?? 0;
    const part = partOf(ship);
    drops.push({ at: ship, depth: height });
    if (!findings.sounded.includes(part)) findings.sounded.push(part);
    ping(Math.min(6, echoSeconds(-height)));
    chart.redraw();
    const missing = LEFT.filter(([id]) => !findings.sounded.includes(id)).map(([, text]) => text);
    say.replaceChildren(
      h('b', {}, `${PLACE[part]}: ${metres(height)} deep. `),
      g.measured[cell] ? `The echo of a real ship takes ${echoSeconds(-height).toFixed(1)} seconds here. ` : 'No ship has measured this point, it is estimated from satellite data. ',
      missing.length ? `Still to check: ${missing.join(', ')}.` : 'That is a proper survey.',
    );
    if (drops.filter(({ at }) => partOf(at) !== 'outside').length >= 3 && !enough.isConnected) slot.append(enough);
  };

  const enough = h(
    'button',
    {
      class: 'main',
      type: 'button',
      onclick: () => {
        enough.remove();
        help.remove();
        say.remove();
        tick();
        setView('old');
        slot.append(tabs, legend, ask);
      },
    },
    'Enough. Compare with the grid of 2008',
  );
  const LEGENDS = {
    search: '',
    old: 'The GEBCO world grid of 2008. The yellow points stand 1 m above the sea, on top of a huge smooth bump.',
    full: 'The GEBCO world grid of 2022, same window. The strong colours are real measurements by ships, the pale rest is estimated. There is no bump.',
  };
  const legend = h('p', { class: 'small', 'aria-live': 'polite' });
  const tab = (id: 'old' | 'full', text: string): HTMLButtonElement =>
    h('button', { type: 'button', onclick: () => (tick(), setView(id)) }, text);
  const buttons = { old: tab('old', 'What the grid said in 2008'), full: tab('full', 'What the grid says today') };
  const tabs = h('div', { class: 'buttons toggle' }, buttons.old, buttons.full);
  const setView = (id: 'old' | 'full'): void => {
    view = id;
    legend.textContent = LEGENDS[id];
    buttons.old.setAttribute('aria-pressed', String(id === 'old'));
    buttons.full.setAttribute('aria-pressed', String(id === 'full'));
    canvas.setAttribute('aria-label', LEGENDS[id]);
    canvas.style.cursor = 'default';
    chart.redraw();
  };

  const { outline_shallowest_m: high, outline_deepest_m: low } = evidence.facts;
  const ask = question(
    'What does that say about 1876?',
    [
      { text: 'There was an island, and it sank', why: `To get from the surface to ${metres(high)} by now, it had to sink more than ten metres a year, all 25 kilometres of it. We will ask the volcano about that in a moment.` },
      { text: 'There was never an island here', right: true, why: 'Yes. The sea floor is far too deep, along the whole outline.' },
      { text: 'The ships measured the wrong place', why: 'The band of measurements runs right across the dotted outline. It is the right place.' },
      { text: 'It is there, hidden between two soundings', why: 'An island of 25 kilometres, with a foot more than a kilometre deep? It would show on every line across it.' },
    ],
    (wrong) => {
      findings.depthWrong = wrong;
      setView('full');
      sheet.append(
        finding(
          true,
          `${metres(high)} at the very least`,
          h(
            'p',
            {},
            `In the grid of 2022 the sea floor inside the outline lies between ${metres(high)} and ${metres(low)} deep, and ships have measured about four fifths of it. The one metre of land in the grid of 2008 was not a measurement.`,
          ),
          h('p', {}, 'So how did an island get onto the maps, and why did it stay? Five suspects are waiting, and each of them has a story.'),
          continueButton('Question the suspects', next),
        ),
      );
    },
  );
  const help = hint(file, 'An island this long needs more than one sounding. Try its top, its middle and its foot, then one spot outside the dotted line.');

  sheet.append(
    heading(
      'Sail there and measure',
      'You have a ship with an echo sounder. Measure the whole island: both ends, the middle, and one spot next to it to compare.',
    ),
    h('div', { class: 'map-box flat' }, canvas),
    say,
    slot,
    h('p', { class: 'small' }, 'Real depths from the ', a(SOURCE.gebco, 'GEBCO world grids of 2008 and 2022'), '. Each point covers about two kilometres. Not for navigation.'),
    help,
  );
  return () => chart.stop();
};
